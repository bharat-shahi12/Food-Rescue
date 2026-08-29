package com.foodrescue.repository;

import com.foodrescue.entity.RecipientProfile;
import com.foodrescue.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface RecipientProfileRepository extends JpaRepository<RecipientProfile, Long> {
    Optional<RecipientProfile> findByUser(User user);
}
