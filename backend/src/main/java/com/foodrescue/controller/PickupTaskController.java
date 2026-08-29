package com.foodrescue.controller;

import com.foodrescue.entity.PickupTask;
import com.foodrescue.service.PickupTaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pickups")
@RequiredArgsConstructor
public class PickupTaskController {

    private final PickupTaskService pickupTaskService;

    @GetMapping("/available")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<List<PickupTask>> getAvailableTasks() {
        return ResponseEntity.ok(pickupTaskService.getAvailableTasks());
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<List<PickupTask>> getMyTasks(Authentication authentication) {
        return ResponseEntity.ok(pickupTaskService.getMyTasks(authentication.getName()));
    }

    @GetMapping("/donation/{donationId}")
    @PreAuthorize("hasAnyRole('DONOR', 'RECIPIENT', 'VOLUNTEER')")
    public ResponseEntity<PickupTask> getTaskByDonationId(@PathVariable Long donationId) {
        return ResponseEntity.ok(pickupTaskService.getTaskByDonationId(donationId));
    }

    @PostMapping("/{id}/accept")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<PickupTask> acceptTask(
            @PathVariable Long id, 
            Authentication authentication) {
        return ResponseEntity.ok(pickupTaskService.acceptTask(id, authentication.getName()));
    }

    @PutMapping("/{id}/collect")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<PickupTask> markCollected(
            @PathVariable Long id, 
            Authentication authentication) {
        return ResponseEntity.ok(pickupTaskService.markCollected(id, authentication.getName()));
    }

    @PutMapping("/{id}/deliver")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<PickupTask> markDelivered(
            @PathVariable Long id, 
            Authentication authentication) {
        return ResponseEntity.ok(pickupTaskService.markDelivered(id, authentication.getName()));
    }


}
