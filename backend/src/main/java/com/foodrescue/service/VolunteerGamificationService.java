package com.foodrescue.service;

import com.foodrescue.entity.VolunteerProfile;
import com.foodrescue.repository.VolunteerProfileRepository;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VolunteerGamificationService {

    private final VolunteerProfileRepository volunteerProfileRepository;

    @Data
    @Builder
    public static class LeaderboardEntry {
        private String name;
        private Integer points;
        private Integer level;
        private Integer completedDeliveries;
    }

    public List<LeaderboardEntry> getLeaderboard() {
        return volunteerProfileRepository.findAll().stream()
                .filter(profile -> profile.getPoints() != null && profile.getPoints() > 0)
                .sorted((a, b) -> b.getPoints().compareTo(a.getPoints()))
                .limit(5)
                .map(profile -> LeaderboardEntry.builder()
                        .name(profile.getUser().getName())
                        .points(profile.getPoints())
                        .level(profile.getLevel())
                        .completedDeliveries(profile.getCompletedDeliveries() != null ? profile.getCompletedDeliveries() : 0)
                        .build())
                .collect(Collectors.toList());
    }
    
    public LeaderboardEntry getMyImpact(String email) {
        return volunteerProfileRepository.findAll().stream()
                .filter(p -> p.getUser().getEmail().equals(email))
                .findFirst()
                .map(profile -> LeaderboardEntry.builder()
                        .name(profile.getUser().getName())
                        .points(profile.getPoints() != null ? profile.getPoints() : 0)
                        .level(profile.getLevel() != null ? profile.getLevel() : 1)
                        .completedDeliveries(profile.getCompletedDeliveries() != null ? profile.getCompletedDeliveries() : 0)
                        .build())
                .orElse(LeaderboardEntry.builder().points(0).level(1).completedDeliveries(0).build());
    }
}
