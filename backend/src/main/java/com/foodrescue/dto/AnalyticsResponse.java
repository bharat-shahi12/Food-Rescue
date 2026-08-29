package com.foodrescue.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsResponse {
    private Long mealsRescued;
    private Long activeRescueMissions;
    private Long smartMatchesToday;
    private Long emergencyRescues;
}
