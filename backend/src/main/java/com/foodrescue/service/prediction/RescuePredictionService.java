package com.foodrescue.service.prediction;

import com.foodrescue.dto.RescuePredictionResponse;
import com.foodrescue.entity.FoodDonation;
import com.foodrescue.repository.FoodDonationRepository;
import com.foodrescue.service.EventPublisherService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RescuePredictionService {

    private final FoodDonationRepository foodDonationRepository;
    private final EventPublisherService eventPublisher;

    public RescuePredictionResponse predictSuccess(Long donationId) {
        FoodDonation donation = foodDonationRepository.findById(donationId)
                .orElseThrow(() -> new RuntimeException("Donation not found"));

        List<String> factors = new ArrayList<>();
        int baseProbability = 50; // Start at 50/50

        long minutesToExpiry = ChronoUnit.MINUTES.between(LocalDateTime.now(), donation.getExpiryDate());

        // Simple heuristic rules
        if (minutesToExpiry > 120) {
            baseProbability += 30;
            factors.add("✓ Enough time before expiry");
        } else if (minutesToExpiry > 60) {
            baseProbability += 10;
            factors.add("✓ Moderate time before expiry");
        } else if (minutesToExpiry > 0) {
            baseProbability -= 30;
            factors.add("⚠ Extremely close to expiry");
        } else {
            baseProbability = 0;
            factors.add("⚠ Already expired");
        }

        if (donation.getStatus().name().equals("RESERVED") || donation.getStatus().name().equals("PICKUP_ASSIGNED")) {
            baseProbability += 40;
            factors.add("✓ Already claimed by NGO/Volunteer");
        } else if (donation.getStatus().name().equals("AVAILABLE")) {
            factors.add("⚠ Waiting for NGO claim");
        }

        if (donation.getQuantity() != null && donation.getQuantity() > 100) {
            baseProbability -= 10;
            factors.add("⚠ High volume might require larger vehicle");
        }

        baseProbability = Math.min(99, Math.max(1, baseProbability)); // Cap 1-99%

        String confidence = baseProbability > 75 ? "HIGH" : (baseProbability > 40 ? "MEDIUM" : "LOW");
        int estimatedRescueMinutes = 45; // arbitrary static for now

        RescuePredictionResponse response = RescuePredictionResponse.builder()
                .donationId(donationId)
                .successProbability(baseProbability)
                .confidence(confidence)
                .estimatedRescueMinutes(estimatedRescueMinutes)
                .expiryRemainingMinutes(minutesToExpiry > 0 ? minutesToExpiry : 0)
                .factors(factors)
                .build();

        eventPublisher.publishEvent("/topic/donations", "RESCUE_PROBABILITY_UPDATED", donationId, response);
        return response;
    }
}
