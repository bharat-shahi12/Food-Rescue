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
public class NgoRecommendationResponse {
    private Long donationId;
    private List<NgoRecommendation> recommendations;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class NgoRecommendation {
        private Long ngoId;
        private String ngoName;
        private Double distanceKm;
        private Integer matchScore;
        private List<String> reasons;
    }
}
