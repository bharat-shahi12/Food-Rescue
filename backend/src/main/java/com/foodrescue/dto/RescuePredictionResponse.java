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
public class RescuePredictionResponse {
    private Long donationId;
    private Integer successProbability; // 0-100
    private String confidence; // LOW, MEDIUM, HIGH
    private Integer estimatedRescueMinutes;
    private Long expiryRemainingMinutes;
    private List<String> factors;
}
