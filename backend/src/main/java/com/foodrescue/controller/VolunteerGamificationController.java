package com.foodrescue.controller;

import com.foodrescue.service.VolunteerGamificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/gamification")
@RequiredArgsConstructor
public class VolunteerGamificationController {

    private final VolunteerGamificationService gamificationService;

    @GetMapping("/leaderboard")
    public ResponseEntity<List<VolunteerGamificationService.LeaderboardEntry>> getLeaderboard() {
        return ResponseEntity.ok(gamificationService.getLeaderboard());
    }

    @GetMapping("/my-impact")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<VolunteerGamificationService.LeaderboardEntry> getMyImpact(Authentication authentication) {
        return ResponseEntity.ok(gamificationService.getMyImpact(authentication.getName()));
    }
}
