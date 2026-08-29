package com.foodrescue.controller;

import com.foodrescue.dto.NgoRecommendationResponse;
import com.foodrescue.service.recommendation.NgoRecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/donations")
@RequiredArgsConstructor
public class RecommendationController {

    private final NgoRecommendationService ngoRecommendationService;
    private final com.foodrescue.service.risk.FoodWasteRiskService foodWasteRiskService;
    private final com.foodrescue.service.recommendation.VolunteerRecommendationService volunteerRecommendationService;

    @GetMapping("/{id}/ngo-recommendations")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<NgoRecommendationResponse> getNgoRecommendations(@PathVariable Long id) {
        NgoRecommendationResponse response = ngoRecommendationService.recommendNgosForDonation(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/risk-analysis")
    public ResponseEntity<com.foodrescue.dto.RiskAssessmentResponse> getRiskAnalysis(@PathVariable Long id) {
        com.foodrescue.dto.RiskAssessmentResponse response = foodWasteRiskService.analyzeRisk(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/tasks/{id}/volunteer-recommendations")
    public ResponseEntity<com.foodrescue.dto.VolunteerRecommendationResponse> getVolunteerRecommendations(@PathVariable Long id) {
        com.foodrescue.dto.VolunteerRecommendationResponse response = volunteerRecommendationService.recommendVolunteersForTask(id);
        return ResponseEntity.ok(response);
    }
}
