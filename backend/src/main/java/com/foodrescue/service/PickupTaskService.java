package com.foodrescue.service;

import com.foodrescue.entity.*;
import com.foodrescue.repository.FoodDonationRepository;
import com.foodrescue.repository.PickupTaskRepository;
import com.foodrescue.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PickupTaskService {

    private final PickupTaskRepository pickupTaskRepository;
    private final UserRepository userRepository;
    private final FoodDonationRepository donationRepository;
    private final NotificationService notificationService;
    private final EventPublisherService eventPublisher;
    private final com.foodrescue.repository.VolunteerProfileRepository volunteerProfileRepository;

    public List<PickupTask> getAvailableTasks() {
        return pickupTaskRepository.findByStatus(PickupTaskStatus.AVAILABLE);
    }

    public List<PickupTask> getMyTasks(String volunteerEmail) {
        User volunteer = userRepository.findByEmail(volunteerEmail)
                .orElseThrow(() -> new RuntimeException("Volunteer not found"));
        return pickupTaskRepository.findByVolunteer(volunteer);
    }

    @Transactional
    public PickupTask acceptTask(Long taskId, String volunteerEmail) {
        PickupTask task = pickupTaskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
                
        User volunteer = userRepository.findByEmail(volunteerEmail)
                .orElseThrow(() -> new RuntimeException("Volunteer not found"));

        if (task.getStatus() != PickupTaskStatus.AVAILABLE) {
            throw new RuntimeException("Task is not available");
        }

        task.setVolunteer(volunteer);
        task.setStatus(PickupTaskStatus.ACCEPTED);
        task.setAcceptedAt(LocalDateTime.now());
        

        pickupTaskRepository.save(task);

        FoodDonation donation = task.getDonation();
        donation.setStatus(FoodDonationStatus.PICKUP_ASSIGNED);
        donationRepository.save(donation);
        
        notificationService.sendNotification(
            donation.getDonor(), 
            "Pickup Assigned", 
            "A volunteer has accepted your pickup request.", 
            NotificationType.PICKUP_ASSIGNED
        );

        eventPublisher.publishEvent("/topic/events", "PICKUP_ACCEPTED", taskId, task);

        return task;
    }

    @Transactional
    public PickupTask markCollected(Long taskId, String volunteerEmail) {
        PickupTask task = getTaskForVolunteer(taskId, volunteerEmail);

        if (task.getStatus() != PickupTaskStatus.ACCEPTED) {
            throw new RuntimeException("Task must be ACCEPTED to be marked as collected");
        }

        task.setStatus(PickupTaskStatus.COLLECTED);
        task.setCollectedAt(LocalDateTime.now());
        pickupTaskRepository.save(task);

        FoodDonation donation = task.getDonation();
        donation.setStatus(FoodDonationStatus.COLLECTED);
        donationRepository.save(donation);
        
        notificationService.sendNotification(
            donation.getDonor(), 
            "Food Collected", 
            "The volunteer has collected your donation.", 
            NotificationType.FOOD_COLLECTED
        );

        eventPublisher.publishEvent("/topic/events", "FOOD_COLLECTED", taskId, task);

        return task;
    }

    @Transactional
    public PickupTask markDelivered(Long taskId, String volunteerEmail) {
        PickupTask task = getTaskForVolunteer(taskId, volunteerEmail);

        if (task.getStatus() != PickupTaskStatus.COLLECTED) {
            throw new RuntimeException("Task must be COLLECTED to be marked as delivered");
        }

        task.setStatus(PickupTaskStatus.DELIVERED);
        task.setDeliveredAt(LocalDateTime.now());
        pickupTaskRepository.save(task);

        FoodDonation donation = task.getDonation();
        donation.setStatus(FoodDonationStatus.DROPPED_OFF);
        donationRepository.save(donation);
        
        // Find recipient from claims (simplified logic assuming one approved claim per donation)
        // Since we don't have direct access here, we just send a general success message
        
        // Gamification: Award points to Volunteer
        com.foodrescue.entity.VolunteerProfile profile = volunteerProfileRepository.findByUser(task.getVolunteer())
                .orElse(null);
        if (profile != null) {
            int currentPoints = profile.getPoints() == null ? 0 : profile.getPoints();
            int currentLevel = profile.getLevel() == null ? 1 : profile.getLevel();
            int newPoints = currentPoints + 20; // 20 points per delivery
            int newLevel = (newPoints / 100) + 1; // Level up every 100 points
            
            profile.setPoints(newPoints);
            profile.setLevel(newLevel);
            
            if (profile.getCompletedDeliveries() == null) {
                profile.setCompletedDeliveries(1);
            } else {
                profile.setCompletedDeliveries(profile.getCompletedDeliveries() + 1);
            }
            volunteerProfileRepository.save(profile);
        }

        eventPublisher.publishEvent("/topic/events", "FOOD_DELIVERED", taskId, task);
        
        return task;
    }


    private PickupTask getTaskForVolunteer(Long taskId, String volunteerEmail) {
        PickupTask task = pickupTaskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
                
        if (task.getVolunteer() == null || !task.getVolunteer().getEmail().equals(volunteerEmail)) {
            throw new RuntimeException("You are not assigned to this task");
        }
        return task;
    }

    public PickupTask getTaskByDonationId(Long donationId) {
        return pickupTaskRepository.findByDonationId(donationId)
                .orElseThrow(() -> new RuntimeException("Task not found for this donation"));
    }
}
