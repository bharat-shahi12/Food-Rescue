package com.foodrescue.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RiskAssessmentResponse {
    private Long donationId;
    private Integer wasteRiskScore;
    private String riskLevel; // LOW, MEDIUM, HIGH, CRITICAL
    private List<String> reasons;
    private String recommendedAction;
}
