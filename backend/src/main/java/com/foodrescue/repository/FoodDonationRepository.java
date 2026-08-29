package com.foodrescue.repository;

import com.foodrescue.entity.FoodDonation;
import com.foodrescue.entity.FoodDonationStatus;
import com.foodrescue.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FoodDonationRepository extends JpaRepository<FoodDonation, Long> {
    List<FoodDonation> findByDonor(User donor);
    List<FoodDonation> findByStatus(FoodDonationStatus status);
}
