package com.foodrescue.service.recommendation;

import com.foodrescue.dto.VolunteerRecommendationResponse;
import com.foodrescue.entity.FoodDonation;
import com.foodrescue.entity.PickupTask;
import com.foodrescue.entity.RecipientProfile;
import com.foodrescue.entity.VolunteerProfile;
import com.foodrescue.repository.DonationClaimRepository;
import com.foodrescue.repository.PickupTaskRepository;
import com.foodrescue.repository.RecipientProfileRepository;
import com.foodrescue.repository.VolunteerProfileRepository;
import com.foodrescue.service.EventPublisherService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VolunteerRecommendationService {

    private final VolunteerProfileRepository volunteerProfileRepository;
    private final PickupTaskRepository pickupTaskRepository;
    private final RecipientProfileRepository recipientProfileRepository;
    private final DonationClaimRepository donationClaimRepository;
    private final DistanceCalculator distanceCalculator;
    private final EventPublisherService eventPublisher;

    private static final double MAX_SEARCH_RADIUS_KM = 30.0;

    public VolunteerRecommendationResponse recommendVolunteersForTask(Long taskId) {
        PickupTask task = pickupTaskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        FoodDonation donation = task.getDonation();
        
        // Find approved claim for this donation
        com.foodrescue.entity.DonationClaim claim = donationClaimRepository.findByDonation(donation)
                .stream()
                .filter(c -> c.getStatus().name().equals("APPROVED") || c.getStatus().name().equals("COMPLETED"))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Approved claim not found for donation"));

        // Find NGO location
        RecipientProfile ngo = recipientProfileRepository.findByUser(claim.getRecipient())
                .orElseThrow(() -> new RuntimeException("NGO profile not found"));

        List<VolunteerProfile> allVolunteers = volunteerProfileRepository.findAll();
        List<VolunteerRecommendationResponse.VolunteerRecommendation> recommendations = new ArrayList<>();

        for (VolunteerProfile vol : allVolunteers) {
            if (vol.getIsAvailable() != null && !vol.getIsAvailable()) continue;

            double distanceToDonor = distanceCalculator.calculateDistance(
                    vol.getLatitude(), vol.getLongitude(),
                    donation.getLatitude(), donation.getLongitude()
            );

            double distanceDonorToNgo = distanceCalculator.calculateDistance(
                    donation.getLatitude(), donation.getLongitude(),
                    ngo.getLatitude(), ngo.getLongitude()
            );

            if (distanceToDonor > MAX_SEARCH_RADIUS_KM) continue;

            // Distance to Donor × 35%
            double distanceScore = Math.max(0, 100 - (distanceToDonor / MAX_SEARCH_RADIUS_KM) * 100);
            
            // Availability × 25%
            double availabilityScore = 100; // already filtered for available
            
            // Workload × 15% (assume max 5 tasks is 0 score)
            double workloadScore = 100;
            if (vol.getCurrentActiveTasks() != null) {
                workloadScore = Math.max(0, 100 - (vol.getCurrentActiveTasks() * 20));
            }

            // Reliability × 15%
            double reliabilityScore = vol.getReliabilityScore() != null ? vol.getReliabilityScore() : 80;

            // Performance × 10% (completed deliveries)
            double performanceScore = 50;
            if (vol.getCompletedDeliveries() != null) {
                performanceScore = Math.min(100, 50 + vol.getCompletedDeliveries() * 2);
            }

            double finalScore = (distanceScore * 0.35) +
                                (availabilityScore * 0.25) +
                                (workloadScore * 0.15) +
                                (reliabilityScore * 0.15) +
                                (performanceScore * 0.10);

            List<String> reasons = new ArrayList<>();
            if (distanceScore > 80) reasons.add("Very close to pickup location");
            if (workloadScore == 100) reasons.add("Currently available with 0 active deliveries");
            if (reliabilityScore > 90) reasons.add("Excellent reliability rating");

            recommendations.add(VolunteerRecommendationResponse.VolunteerRecommendation.builder()
                    .volunteerId(vol.getUser().getId())
                    .volunteerName(vol.getUser().getName())
                    .distanceKm(Math.round(distanceToDonor * 10.0) / 10.0)
                    .matchScore((int) finalScore)
                    .reasons(reasons)
                    .totalRouteKm(Math.round((distanceToDonor + distanceDonorToNgo) * 10.0) / 10.0)
                    .build());
        }

        recommendations.sort(Comparator.comparingInt(VolunteerRecommendationResponse.VolunteerRecommendation::getMatchScore).reversed());

        if (recommendations.size() > 3) {
            recommendations = recommendations.subList(0, 3);
        }

        VolunteerRecommendationResponse response = VolunteerRecommendationResponse.builder()
                .taskId(taskId)
                .recommendations(recommendations)
                .build();

        eventPublisher.publishEvent("/topic/recommendations", "SMART_VOLUNTEER_RECOMMENDED", taskId, response);

        return response;
    }
}
