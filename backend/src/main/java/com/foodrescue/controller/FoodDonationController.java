package com.foodrescue.controller;

import com.foodrescue.dto.DonationRequest;
import com.foodrescue.entity.FoodDonation;
import com.foodrescue.service.FoodDonationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/donations")
@RequiredArgsConstructor
public class FoodDonationController {

    private final FoodDonationService donationService;
    private final com.foodrescue.service.MatchingService matchingService;

    @GetMapping
    public ResponseEntity<List<FoodDonation>> getAllAvailableDonations() {
        return ResponseEntity.ok(donationService.getAllAvailableDonations());
    }

    @GetMapping("/{id}")
    public ResponseEntity<FoodDonation> getDonationById(@PathVariable Long id) {
        return ResponseEntity.ok(donationService.getDonationById(id));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<List<FoodDonation>> getMyDonations(Authentication authentication) {
        return ResponseEntity.ok(donationService.getDonationsByDonor(authentication.getName()));
    }

    @PostMapping
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<FoodDonation> createDonation(
            @Valid @RequestBody DonationRequest request, 
            Authentication authentication) {
        return ResponseEntity.ok(donationService.createDonation(authentication.getName(), request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<FoodDonation> updateDonation(
            @PathVariable Long id, 
            @Valid @RequestBody DonationRequest request, 
            Authentication authentication) {
        return ResponseEntity.ok(donationService.updateDonation(id, authentication.getName(), request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<?> deleteDonation(
            @PathVariable Long id, 
            Authentication authentication) {
        donationService.deleteDonation(id, authentication.getName());
        return ResponseEntity.ok("Donation cancelled successfully");
    }

    @GetMapping("/{id}/matches")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<List<com.foodrescue.service.MatchingService.NGOMatch>> getMatches(@PathVariable Long id) {
        return ResponseEntity.ok(matchingService.getMatchesForDonation(id));
    }
}
