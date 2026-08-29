package com.foodrescue.repository;

import com.foodrescue.entity.DonationClaim;
import com.foodrescue.entity.FoodDonation;
import com.foodrescue.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DonationClaimRepository extends JpaRepository<DonationClaim, Long> {
    List<DonationClaim> findByRecipient(User recipient);
    List<DonationClaim> findByDonation(FoodDonation donation);
    boolean existsByDonationAndRecipient(FoodDonation donation, User recipient);
}
