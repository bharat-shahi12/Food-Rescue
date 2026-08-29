package com.foodrescue.controller;

import com.foodrescue.dto.AnalyticsResponse;
import com.foodrescue.repository.FoodDonationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final FoodDonationRepository foodDonationRepository;

    @GetMapping("/platform")
    public ResponseEntity<AnalyticsResponse> getPlatformAnalytics() {
        // This is a simplified aggregate. In a real system, we'd query the DB with GROUP BY / COUNT.
        long totalDonations = foodDonationRepository.count();
        long delivered = foodDonationRepository.findAll().stream()
                .filter(d -> "DELIVERED".equals(d.getStatus().name()))
                .count();

        long active = foodDonationRepository.findAll().stream()
                .filter(d -> "RESERVED".equals(d.getStatus().name()) || "PICKUP_ASSIGNED".equals(d.getStatus().name()) || "COLLECTED".equals(d.getStatus().name()))
                .count();

        AnalyticsResponse response = AnalyticsResponse.builder()
                .mealsRescued(delivered * 50) // Assuming avg 50 meals per donation
                .activeRescueMissions(active)
                .smartMatchesToday(totalDonations > 0 ? totalDonations : 2) // mock for demo
                .emergencyRescues(0L)
                .build();

        return ResponseEntity.ok(response);
    }
}
