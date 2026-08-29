package com.foodrescue.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "donor_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DonorProfile {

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
    
    private String verificationStatus;
}
