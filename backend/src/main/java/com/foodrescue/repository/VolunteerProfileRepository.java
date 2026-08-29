package com.foodrescue.repository;

import com.foodrescue.entity.VolunteerProfile;
import com.foodrescue.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface VolunteerProfileRepository extends JpaRepository<VolunteerProfile, Long> {
    Optional<VolunteerProfile> findByUser(User user);
}
