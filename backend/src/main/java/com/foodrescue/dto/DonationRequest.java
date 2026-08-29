package com.foodrescue.dto;

import com.foodrescue.entity.FoodCategory;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class DonationRequest {
    
    @NotBlank(message = "Title is required")
    private String title;

    private String description;

    @NotNull(message = "Category is required")
    private FoodCategory category;

    @NotNull(message = "Quantity is required")
    private Double quantity;

    @NotBlank(message = "Unit is required")
    private String unit;

    private Integer servings;

    private LocalDateTime preparationDate;
    
    @NotNull(message = "Expiry date is required")
    private LocalDateTime expiryDate;

    @NotNull(message = "Pickup start time is required")
    private LocalDateTime pickupStartTime;

    @NotNull(message = "Pickup end time is required")
    private LocalDateTime pickupEndTime;

    @NotBlank(message = "Pickup address is required")
    private String pickupAddress;

    private Double latitude;
    private Double longitude;

    private String dietaryInformation;
    private String allergens;
    private String storageInstructions;
    
    private String imageUrl;
    private String designatedSafeZone;
}
