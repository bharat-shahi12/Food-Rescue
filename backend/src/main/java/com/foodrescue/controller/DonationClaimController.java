package com.foodrescue.controller;

import com.foodrescue.entity.DonationClaim;
import com.foodrescue.service.DonationClaimService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/claims")
@RequiredArgsConstructor
public class DonationClaimController {

    private final DonationClaimService claimService;

    @PostMapping("/donation/{donationId}")
    @PreAuthorize("hasRole('RECIPIENT')")
    public ResponseEntity<DonationClaim> claimDonation(
            @PathVariable Long donationId, 
            Authentication authentication) {
        return ResponseEntity.ok(claimService.claimDonation(donationId, authentication.getName()));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('RECIPIENT')")
    public ResponseEntity<List<DonationClaim>> getMyClaims(Authentication authentication) {
        return ResponseEntity.ok(claimService.getMyClaims(authentication.getName()));
    }
    
    @GetMapping("/donation/{donationId}")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<List<DonationClaim>> getClaimsForDonation(
            @PathVariable Long donationId,
            Authentication authentication) {
        return ResponseEntity.ok(claimService.getClaimsForDonation(donationId, authentication.getName()));
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<DonationClaim> approveClaim(
            @PathVariable Long id, 
            Authentication authentication) {
        return ResponseEntity.ok(claimService.approveClaim(id, authentication.getName()));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<DonationClaim> rejectClaim(
            @PathVariable Long id, 
            Authentication authentication) {
        return ResponseEntity.ok(claimService.rejectClaim(id, authentication.getName()));
    }

    @PutMapping("/{id}/confirm-receipt")
    @PreAuthorize("hasRole('RECIPIENT')")
    public ResponseEntity<DonationClaim> confirmReceipt(
            @PathVariable Long id, 
            Authentication authentication) {
        return ResponseEntity.ok(claimService.confirmReceipt(id, authentication.getName()));
    }
}
