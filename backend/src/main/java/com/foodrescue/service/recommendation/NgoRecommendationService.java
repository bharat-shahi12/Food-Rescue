package com.foodrescue.service.recommendation;

import com.foodrescue.dto.NgoRecommendationResponse;
import com.foodrescue.entity.FoodDonation;
import com.foodrescue.entity.RecipientProfile;
import com.foodrescue.repository.FoodDonationRepository;
import com.foodrescue.repository.RecipientProfileRepository;
import com.foodrescue.service.EventPublisherService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NgoRecommendationService {

    private final RecipientProfileRepository recipientProfileRepository;
    private final FoodDonationRepository foodDonationRepository;
    private final DistanceCalculator distanceCalculator;
    private final EventPublisherService eventPublisher;

    private static final double MAX_SEARCH_RADIUS_KM = 20.0;

    public NgoRecommendationResponse recommendNgosForDonation(Long donationId) {
        FoodDonation donation = foodDonationRepository.findById(donationId)
                .orElseThrow(() -> new RuntimeException("Donation not found"));

        if (donation.getLatitude() == null || donation.getLongitude() == null) {
            throw new RuntimeException("Donation location is missing");
        }

        List<RecipientProfile> allNgos = recipientProfileRepository.findAll();
        List<NgoRecommendationResponse.NgoRecommendation> recommendations = new ArrayList<>();

        for (RecipientProfile ngo : allNgos) {
            if (ngo.getIsAvailable() != null && !ngo.getIsAvailable()) continue; // Skip unavailable

            double distance = distanceCalculator.calculateDistance(
                    donation.getLatitude(), donation.getLongitude(),
                    ngo.getLatitude(), ngo.getLongitude()
            );

            if (distance > MAX_SEARCH_RADIUS_KM) continue; // Skip too far

            // Calculate Scores (0-100)
            double distanceScore = Math.max(0, 100 - (distance / MAX_SEARCH_RADIUS_KM) * 100);
            
            double foodCompatScore = 50;
            if (ngo.getPreferredFoodCategories() != null && ngo.getPreferredFoodCategories().contains(donation.getCategory().name())) {
                foodCompatScore = 100;
            }

            double capacityScore = 100;
            if (ngo.getMaximumCapacity() != null && ngo.getMaximumCapacity() > 0) {
                int current = ngo.getCurrentCapacity() != null ? ngo.getCurrentCapacity() : 0;
                capacityScore = Math.max(0, 100 - ((double) current / ngo.getMaximumCapacity()) * 100);
            }

            double urgencyScore = 100;
            long hoursToExpiry = ChronoUnit.HOURS.between(LocalDateTime.now(), donation.getExpiryDate());
            if (hoursToExpiry < 2) urgencyScore = 50; // if it's very urgent, maybe smaller NGOs have less urgency capacity?

            double reliabilityScore = ngo.getReliabilityScore() != null ? ngo.getReliabilityScore() : 80;

            double workloadScore = 100;
            if (ngo.getCurrentActiveDeliveries() != null) {
                workloadScore = Math.max(0, 100 - (ngo.getCurrentActiveDeliveries() * 20));
            }

            // Weights
            // Distance 30%, Food 25%, Capacity 15%, Urgency 15%, Reliability 10%, Workload 5%
            double finalScore = (distanceScore * 0.30) +
                                (foodCompatScore * 0.25) +
                                (capacityScore * 0.15) +
                                (urgencyScore * 0.15) +
                                (reliabilityScore * 0.10) +
                                (workloadScore * 0.05);

            List<String> reasons = new ArrayList<>();
            if (distanceScore > 80) reasons.add("Very close to donation");
            if (foodCompatScore == 100) reasons.add("High demand for " + donation.getCategory().name());
            if (capacityScore > 50) reasons.add("Sufficient capacity");
            if (reliabilityScore > 90) reasons.add("Excellent reliability");

            recommendations.add(NgoRecommendationResponse.NgoRecommendation.builder()
                    .ngoId(ngo.getUser().getId()) // using User ID since that's what claims use
                    .ngoName(ngo.getOrganizationName() != null ? ngo.getOrganizationName() : ngo.getUser().getName())
                    .distanceKm(Math.round(distance * 10.0) / 10.0)
                    .matchScore((int) finalScore)
                    .reasons(reasons)
                    .build());
        }

        // Sort by match score descending
        recommendations.sort(Comparator.comparingInt(NgoRecommendationResponse.NgoRecommendation::getMatchScore).reversed());

        // Keep top 3
        if (recommendations.size() > 3) {
            recommendations = recommendations.subList(0, 3);
        }

        NgoRecommendationResponse response = NgoRecommendationResponse.builder()
                .donationId(donationId)
                .recommendations(recommendations)
                .build();

        // Publish event for real-time dashboard updates if needed
        eventPublisher.publishEvent("/topic/recommendations", "SMART_NGO_RECOMMENDED", donationId, response);

        return response;
    }
}
