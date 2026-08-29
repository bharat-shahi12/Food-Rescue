package com.foodrescue.service.emergency;

import com.foodrescue.entity.FoodDonation;
import com.foodrescue.repository.FoodDonationRepository;
import com.foodrescue.service.EventPublisherService;
import com.foodrescue.service.prediction.RescuePredictionService;
import com.foodrescue.service.risk.FoodWasteRiskService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmergencyRescueService {

    private final FoodDonationRepository foodDonationRepository;
    private final FoodWasteRiskService riskService;
    private final RescuePredictionService predictionService;
    private final EventPublisherService eventPublisher;

    public boolean activateEmergencyRescueIfRequired(Long donationId) {
        FoodDonation donation = foodDonationRepository.findById(donationId)
                .orElseThrow(() -> new RuntimeException("Donation not found"));

        if (!donation.getStatus().name().equals("AVAILABLE")) {
            return false;
        }

        long minutesToExpiry = ChronoUnit.MINUTES.between(LocalDateTime.now(), donation.getExpiryDate());
        int riskScore = riskService.analyzeRisk(donationId).getWasteRiskScore();
        int probability = predictionService.predictSuccess(donationId).getSuccessProbability();

        boolean emergencyTriggered = false;

        if (minutesToExpiry < 60) {
            log.warn("Emergency Triggered: Expiry < 60m for donation {}", donationId);
            emergencyTriggered = true;
        } else if (riskScore >= 80) {
            log.warn("Emergency Triggered: Risk Score >= 80 for donation {}", donationId);
            emergencyTriggered = true;
        } else if (probability < 50) {
            log.warn("Emergency Triggered: Success Probability < 50% for donation {}", donationId);
            emergencyTriggered = true;
        }

        if (emergencyTriggered) {
            // Priority rescue event to all active clients
            eventPublisher.publishEvent("/topic/priority-rescues", "EMERGENCY_RESCUE_ACTIVATED", donationId, "Priority rescue mission activated for " + donation.getTitle());
            
            // Note: We could save an "isPriority" flag to FoodDonation if we updated the schema,
            // but for now we rely on the event broadcast and front-end state.
            return true;
        }

        return false;
    }
}
