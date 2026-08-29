package com.foodrescue.service;

import com.foodrescue.entity.*;
import com.foodrescue.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DonationClaimService {

    private final DonationClaimRepository claimRepository;
    private final FoodDonationRepository donationRepository;
    private final UserRepository userRepository;
    private final PickupTaskRepository pickupTaskRepository;
    private final NotificationService notificationService;
    private final EventPublisherService eventPublisher;

    @Transactional
    public DonationClaim claimDonation(Long donationId, String recipientEmail) {
        FoodDonation donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new RuntimeException("Donation not found"));
        
        User recipient = userRepository.findByEmail(recipientEmail)
                .orElseThrow(() -> new RuntimeException("Recipient not found"));

        if (donation.getStatus() != FoodDonationStatus.AVAILABLE) {
            throw new RuntimeException("Donation is not available for claiming");
        }

        if (claimRepository.existsByDonationAndRecipient(donation, recipient)) {
            throw new RuntimeException("You have already claimed this donation");
        }

        DonationClaim claim = DonationClaim.builder()
                .donation(donation)
                .recipient(recipient)
                .status(ClaimStatus.PENDING)
                .build();
                
        DonationClaim savedClaim = claimRepository.save(claim);
        
        // Notify Donor
        notificationService.sendNotification(
            donation.getDonor(), 
            "New Claim Request", 
            recipient.getName() + " has requested to claim: " + donation.getTitle(), 
            NotificationType.DONATION_CLAIMED
        );

        eventPublisher.publishEvent("/topic/donations", "DONATION_CLAIMED", donationId, savedClaim);

        return savedClaim;
    }

    public List<DonationClaim> getMyClaims(String recipientEmail) {
        User recipient = userRepository.findByEmail(recipientEmail)
                .orElseThrow(() -> new RuntimeException("Recipient not found"));
        return claimRepository.findByRecipient(recipient);
    }
    
    public List<DonationClaim> getClaimsForDonation(Long donationId, String donorEmail) {
        FoodDonation donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new RuntimeException("Donation not found"));
                
        if (!donation.getDonor().getEmail().equals(donorEmail)) {
            throw new RuntimeException("Not authorized to view claims for this donation");
        }
        
        return claimRepository.findByDonation(donation);
    }

    @Transactional
    public DonationClaim approveClaim(Long claimId, String donorEmail) {
        DonationClaim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new RuntimeException("Claim not found"));
                
        FoodDonation donation = claim.getDonation();
        
        if (!donation.getDonor().getEmail().equals(donorEmail)) {
            throw new RuntimeException("Not authorized to approve this claim");
        }
        
        if (donation.getStatus() != FoodDonationStatus.AVAILABLE) {
            throw new RuntimeException("Donation is no longer available");
        }
        
        if (claim.getStatus() != ClaimStatus.PENDING) {
            throw new RuntimeException("Claim is not in pending state");
        }

        // Approve this claim
        claim.setStatus(ClaimStatus.APPROVED);
        claim.setApprovedAt(LocalDateTime.now());
        claimRepository.save(claim);
        
        // Reject all other pending claims for this donation
        List<DonationClaim> otherClaims = claimRepository.findByDonation(donation);
        for (DonationClaim other : otherClaims) {
            if (other.getId().equals(claimId)) continue;
            if (other.getStatus() == ClaimStatus.PENDING) {
                other.setStatus(ClaimStatus.REJECTED);
                other.setRejectedAt(LocalDateTime.now());
                claimRepository.save(other);
            }
        }

        // Update Donation Status
        donation.setStatus(FoodDonationStatus.RESERVED);
        donationRepository.save(donation);

        // Create Pickup Task automatically upon approval
        PickupTask pickupTask = PickupTask.builder()
                .donation(donation)
                .pickupAddress(donation.getPickupAddress())
                .scheduledPickupTime(donation.getPickupStartTime())
                .status(PickupTaskStatus.AVAILABLE)
                .build();
        pickupTaskRepository.save(pickupTask);

        // Notify Recipient
        notificationService.sendNotification(
            claim.getRecipient(), 
            "Claim Approved", 
            "Your claim for " + donation.getTitle() + " has been approved! A volunteer will be assigned for pickup.", 
            NotificationType.CLAIM_APPROVED
        );

        eventPublisher.publishEvent("/topic/events", "CLAIM_APPROVED", claimId, claim);

        return claim;
    }

    @Transactional
    public DonationClaim rejectClaim(Long claimId, String donorEmail) {
        DonationClaim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new RuntimeException("Claim not found"));
                
        FoodDonation donation = claim.getDonation();
        
        if (!donation.getDonor().getEmail().equals(donorEmail)) {
            throw new RuntimeException("Not authorized to reject this claim");
        }
        
        if (claim.getStatus() != ClaimStatus.PENDING) {
            throw new RuntimeException("Claim is not in pending state");
        }

        claim.setStatus(ClaimStatus.REJECTED);
        claim.setRejectedAt(LocalDateTime.now());
        claimRepository.save(claim);

        // Notify Recipient
        notificationService.sendNotification(
            claim.getRecipient(), 
            "Claim Rejected", 
            "Your claim for " + donation.getTitle() + " has been rejected by the donor.", 
            NotificationType.CLAIM_REJECTED
        );

        eventPublisher.publishEvent("/topic/events", "CLAIM_REJECTED", claimId, claim);

        return claim;
    }

    @Transactional
    public DonationClaim confirmReceipt(Long claimId, String recipientEmail) {
        DonationClaim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new RuntimeException("Claim not found"));
                
        if (!claim.getRecipient().getEmail().equals(recipientEmail)) {
            throw new RuntimeException("Not authorized to confirm this receipt");
        }
        
        FoodDonation donation = claim.getDonation();
        
        if (donation.getStatus() != FoodDonationStatus.DROPPED_OFF) {
            throw new RuntimeException("Donation has not been dropped off yet");
        }

        donation.setStatus(FoodDonationStatus.DELIVERED);
        donationRepository.save(donation);

        claim.setStatus(ClaimStatus.COMPLETED);
        claimRepository.save(claim);
        
        // Notify Donor
        notificationService.sendNotification(
            donation.getDonor(), 
            "Donation Received", 
            "The recipient has confirmed receipt of your donation. Thank you!", 
            NotificationType.FOOD_DELIVERED
        );

        eventPublisher.publishEvent("/topic/events", "RECEIPT_CONFIRMED", claimId, claim);

        return claim;
    }
}
