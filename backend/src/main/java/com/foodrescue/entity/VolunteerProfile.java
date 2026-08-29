package com.foodrescue.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "volunteer_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VolunteerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String address;
    private Double latitude;
    private Double longitude;
    
    private Double serviceRadius;
    private String availability;
    private String vehicleType;
    private Boolean verified;

    // Smart Recommendation Fields
    private Boolean isAvailable;
    private Integer currentActiveTasks;
    private Integer completedDeliveries;
    private Double reliabilityScore;
    private Integer averageDeliveryTimeMinutes;
    private java.time.LocalDateTime lastActiveAt;

    // Gamification Fields
    @Builder.Default
    private Integer points = 0;
    
    @Builder.Default
    private Integer level = 1;
    
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "volunteer_badges", joinColumns = @JoinColumn(name = "volunteer_profile_id"))
    @Column(name = "badge_name")
    private java.util.List<String> badges;

}
