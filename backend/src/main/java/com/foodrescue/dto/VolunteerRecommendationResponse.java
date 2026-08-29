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
public class VolunteerRecommendationResponse {
    private Long taskId;
    private List<VolunteerRecommendation> recommendations;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VolunteerRecommendation {
        private Long volunteerId;
        private String volunteerName;
        private Double distanceKm;
        private Integer matchScore;
        private List<String> reasons;
        private Double totalRouteKm;
    }
}
