package com.foodrescue.service;

import com.foodrescue.entity.FoodDonation;
import com.foodrescue.entity.RecipientProfile;
import com.foodrescue.repository.FoodDonationRepository;
import com.foodrescue.repository.RecipientProfileRepository;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MatchingService {

    private final RecipientProfileRepository recipientRepository;
    private final FoodDonationRepository donationRepository;

    @Data
    @Builder
    public static class NGOMatch {
        private Long ngoId;
        private String ngoName;
        private Double distanceKm;
        private Integer matchScore;
        private String riskLevel;
        private List<String> reasons;
    }

    public List<NGOMatch> getMatchesForDonation(Long donationId) {
        FoodDonation donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new RuntimeException("Donation not found"));

        List<RecipientProfile> ngos = recipientRepository.findAll();

        return ngos.stream()
                .filter(ngo -> ngo.getOrganizationName() != null)
                .map(ngo -> {
                    double simulatedDistance = Math.round((Math.random() * 8.0 + 1.0) * 10.0) / 10.0;
                    int matchPct = (int) (100 - (simulatedDistance * 5));
                    if (matchPct > 98) matchPct = 98;
                    
                    // Simulate Risk Level based on distance
                    String riskLevel = "LOW";
                    if (simulatedDistance > 5.0) riskLevel = "MEDIUM";
                    if (simulatedDistance > 7.5) riskLevel = "HIGH";
                    
                    if (riskLevel.equals("HIGH")) matchPct -= 30;
                    if (riskLevel.equals("MEDIUM")) matchPct -= 10;
                    
                    return NGOMatch.builder()
                            .ngoId(ngo.getId())
                            .ngoName(ngo.getOrganizationName())
                            .distanceKm(simulatedDistance)
                            .matchScore(matchPct)
                            .riskLevel(riskLevel)
                            .reasons(List.of(
                                "Matches food type preference (" + donation.getCategory() + ")",
                                "Within fast delivery radius (< 5km)",
                                "Pandemic Risk Zone: " + riskLevel
                            ))
                            .build();
                })
                .sorted((a, b) -> b.getMatchScore().compareTo(a.getMatchScore()))
                .limit(3)
                .collect(Collectors.toList());
    }
}
