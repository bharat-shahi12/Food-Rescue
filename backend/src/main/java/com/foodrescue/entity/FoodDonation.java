package com.foodrescue.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "food_donations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FoodDonation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "donor_id", nullable = false)
    private User donor;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private FoodCategory category;

    private Double quantity;
    private String unit;
    private Integer servings;

    private LocalDateTime preparationDate;
    private LocalDateTime expiryDate;

    private LocalDateTime pickupStartTime;
    private LocalDateTime pickupEndTime;

    private String pickupAddress;
    private Double latitude;
    private Double longitude;

    private String dietaryInformation;
    private String allergens;
    private String storageInstructions;

    private String imageUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private FoodDonationStatus status;

    // Simulated AI Food Safety Fields
    private String safetyRisk;
    private Integer safetyConfidence;

    // Pandemic Safety Layer

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
