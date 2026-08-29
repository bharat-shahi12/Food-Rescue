package com.foodrescue.service;

import com.foodrescue.dto.DonationRequest;
import com.foodrescue.entity.FoodDonation;
import com.foodrescue.entity.FoodDonationStatus;
import com.foodrescue.entity.User;
import com.foodrescue.repository.FoodDonationRepository;
import com.foodrescue.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FoodDonationService {

    private final FoodDonationRepository donationRepository;
    private final UserRepository userRepository;
    private final EventPublisherService eventPublisher;

    @Transactional
    public FoodDonation createDonation(String userEmail, DonationRequest request) {
        User donor = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Donor not found"));

        FoodDonation donation = FoodDonation.builder()
                .donor(donor)
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory())
                .quantity(request.getQuantity())
                .unit(request.getUnit())
                .servings(request.getServings())
                .preparationDate(request.getPreparationDate())
                .expiryDate(request.getExpiryDate())
                .pickupStartTime(request.getPickupStartTime())
                .pickupEndTime(request.getPickupEndTime())
                .pickupAddress(request.getPickupAddress())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .dietaryInformation(request.getDietaryInformation())
                .allergens(request.getAllergens())
                .storageInstructions(request.getStorageInstructions())
                .imageUrl(request.getImageUrl())
                .status(FoodDonationStatus.AVAILABLE)
                .safetyRisk("LOW") // Simulated AI Food Safety Check
                .safetyConfidence(85 + (int)(Math.random() * 14)) // Random 85-98%
                .build();

        FoodDonation savedDonation = donationRepository.save(donation);
        
        eventPublisher.publishEvent("/topic/donations", "DONATION_CREATED", savedDonation.getId(), savedDonation);
        
        return savedDonation;
    }

    public List<FoodDonation> getAllAvailableDonations() {
        return donationRepository.findByStatus(FoodDonationStatus.AVAILABLE);
    }

    public List<FoodDonation> getDonationsByDonor(String userEmail) {
        User donor = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Donor not found"));
        return donationRepository.findByDonor(donor);
    }

    public FoodDonation getDonationById(Long id) {
        return donationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Donation not found"));
    }

    @Transactional
    public FoodDonation updateDonation(Long id, String userEmail, DonationRequest request) {
        FoodDonation donation = getDonationById(id);
        
        if (!donation.getDonor().getEmail().equals(userEmail)) {
            throw new RuntimeException("Not authorized to update this donation");
        }
        
        if (donation.getStatus() != FoodDonationStatus.AVAILABLE) {
            throw new RuntimeException("Cannot update donation in current status: " + donation.getStatus());
        }

        donation.setTitle(request.getTitle());
        donation.setDescription(request.getDescription());
        donation.setCategory(request.getCategory());
        donation.setQuantity(request.getQuantity());
        donation.setUnit(request.getUnit());
        donation.setServings(request.getServings());
        donation.setExpiryDate(request.getExpiryDate());
        donation.setPickupStartTime(request.getPickupStartTime());
        donation.setPickupEndTime(request.getPickupEndTime());
        donation.setPickupAddress(request.getPickupAddress());
        
        if (request.getImageUrl() != null) {
            donation.setImageUrl(request.getImageUrl());
        }
        
        return donationRepository.save(donation);
    }

    @Transactional
    public void deleteDonation(Long id, String userEmail) {
        FoodDonation donation = getDonationById(id);
        
        if (!donation.getDonor().getEmail().equals(userEmail)) {
            throw new RuntimeException("Not authorized to delete this donation");
        }
        
        if (donation.getStatus() != FoodDonationStatus.AVAILABLE) {
            throw new RuntimeException("Cannot delete donation in current status: " + donation.getStatus());
        }
        
        donation.setStatus(FoodDonationStatus.CANCELLED);
        donationRepository.save(donation);
    }
}
