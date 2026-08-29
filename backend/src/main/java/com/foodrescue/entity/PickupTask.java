package com.foodrescue.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "pickup_tasks")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PickupTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "donation_id", nullable = false)
    private FoodDonation donation;

    @ManyToOne
    @JoinColumn(name = "volunteer_id")
    private User volunteer;

    private String pickupAddress;
    private String deliveryAddress;

    private LocalDateTime scheduledPickupTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PickupTaskStatus status;

    private LocalDateTime acceptedAt;
    private LocalDateTime collectedAt;
    private LocalDateTime deliveredAt;
    
    // Pandemic Contactless Handoff

    @CreationTimestamp
    private LocalDateTime createdAt;
}
