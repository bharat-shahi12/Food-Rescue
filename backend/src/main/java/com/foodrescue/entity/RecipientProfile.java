package com.foodrescue.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "recipient_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecipientProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String organizationName;
    private String organizationType;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    private String address;
    private Double latitude;
    private Double longitude;
    
    private Integer peopleServed;
    private String verificationStatus;

    // Smart Recommendation Fields
    private Integer maximumCapacity;
    private Integer currentCapacity;
    private Double serviceRadiusKm;
    private Double reliabilityScore;
    private Boolean isAvailable;
    private String preferredFoodCategories;
    private Integer currentActiveDeliveries;
}
