package com.foodrescue.repository;

import com.foodrescue.entity.PickupTask;
import com.foodrescue.entity.PickupTaskStatus;
import com.foodrescue.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PickupTaskRepository extends JpaRepository<PickupTask, Long> {
    List<PickupTask> findByVolunteer(User volunteer);
    List<PickupTask> findByStatus(PickupTaskStatus status);
    java.util.Optional<PickupTask> findByDonationId(Long donationId);
}
