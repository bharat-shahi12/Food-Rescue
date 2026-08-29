package com.foodrescue.service.risk;

import com.foodrescue.dto.RiskAssessmentResponse;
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
public class FoodWasteRiskService {

    private final FoodDonationRepository foodDonationRepository;
    private final EventPublisherService eventPublisher;

    public RiskAssessmentResponse analyzeRisk(Long donationId) {
        FoodDonation donation = foodDonationRepository.findById(donationId)
                .orElseThrow(() -> new RuntimeException("Donation not found"));

        int riskScore = 0;
        List<String> reasons = new ArrayList<>();

        // 1. Expiry factor (0-50 points)
        long minutesToExpiry = ChronoUnit.MINUTES.between(LocalDateTime.now(), donation.getExpiryDate());
        
        if (minutesToExpiry <= 0) {
            riskScore += 100;
            reasons.add("⚠ Food has already expired or is expiring right now!");
        } else if (minutesToExpiry < 60) {
            riskScore += 50;
            reasons.add("⚠ Food expires in less than 1 hour.");
        } else if (minutesToExpiry < 120) {
            riskScore += 30;
            reasons.add("⚠ Food expires in less than 2 hours.");
        } else {
            riskScore += 10;
            reasons.add("✓ Good amount of time before expiry.");
        }

        // 2. Quantity factor (0-20 points) - higher quantity = higher risk if not picked up
        if (donation.getQuantity() != null && donation.getQuantity() > 100) {
            riskScore += 20;
            reasons.add("⚠ Large quantity increases waste risk.");
        }

        // 3. Status factor - if it's already reserved/assigned, risk drops significantly
        if (donation.getStatus().name().equals("RESERVED") || donation.getStatus().name().equals("PICKUP_ASSIGNED")) {
            riskScore = riskScore / 3;
            reasons.add("✓ Food is already claimed and awaiting pickup.");
        }

        // Normalize score
        riskScore = Math.min(100, Math.max(0, riskScore));

        String riskLevel;
        String action;
        if (riskScore >= 81) {
            riskLevel = "CRITICAL";
            action = "PRIORITY RESCUE";
        } else if (riskScore >= 61) {
            riskLevel = "HIGH";
            action = "PRIORITY RESCUE";
        } else if (riskScore >= 31) {
            riskLevel = "MEDIUM";
            action = "MONITOR";
        } else {
            riskLevel = "LOW";
            action = "NORMAL FLOW";
        }

        RiskAssessmentResponse response = RiskAssessmentResponse.builder()
                .donationId(donationId)
                .wasteRiskScore(riskScore)
                .riskLevel(riskLevel)
                .reasons(reasons)
                .recommendedAction(action)
                .build();

        eventPublisher.publishEvent("/topic/donations", "WASTE_RISK_UPDATED", donationId, response);

        return response;
    }
}
