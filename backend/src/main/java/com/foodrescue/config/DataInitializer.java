package com.foodrescue.config;

import com.foodrescue.entity.*;
import com.foodrescue.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Runs on every application startup.
 * Creates default accounts if they don't already exist.
 * This ensures credentials are always valid — no need to re-register after restarts.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final DonorProfileRepository donorProfileRepository;
    private final RecipientProfileRepository recipientProfileRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        createAccountIfNotExists("Ramesh Restaurant",  "donor@foodrescue.com",    "donor123",     "9876543210", "123 MG Road, Delhi",          Role.DONOR);
        createAccountIfNotExists("Happy Kids NGO",     "ngo@foodrescue.com",      "ngo123",       "9876543211", "456 Charity Lane, Mumbai",    Role.RECIPIENT);
        createAccountIfNotExists("Rahul Delivery",     "volunteer@foodrescue.com","volunteer123", "9876543212", "789 Hero Avenue, Bangalore",  Role.VOLUNTEER);
        createAccountIfNotExists("System Admin",       "admin@foodrescue.com",    "password123",  "9999999999", "HQ",                          Role.ADMIN);
        


        log.info("✅ Default accounts ready — Admin: admin@foodrescue.com / password123 | Donor: donor@foodrescue.com / donor123 | NGO: ngo@foodrescue.com / ngo123 | Volunteer: volunteer@foodrescue.com / volunteer123");
    }

    private void createAccountIfNotExists(String name, String email, String password, String phone, String address, Role role) {
        if (userRepository.existsByEmail(email)) {
            return; // Already exists, skip
        }

        User user = User.builder()
                .name(name)
                .email(email)
                .password(passwordEncoder.encode(password))
                .phone(phone)
                .role(role)
                .enabled(true)
                .build();

        User savedUser = userRepository.save(user);

        switch (role) {
            case DONOR -> donorProfileRepository.save(
                    DonorProfile.builder().user(savedUser)
                    .address(address)
                    .latitude(28.6139)
                    .longitude(77.2090)
                    .verificationStatus("VERIFIED").build());
            case RECIPIENT -> recipientProfileRepository.save(
                    RecipientProfile.builder().user(savedUser)
                    .address(address)
                    .latitude(28.6200)
                    .longitude(77.2100)
                    .maximumCapacity(100)
                    .currentCapacity(20)
                    .serviceRadiusKm(20.0)
                    .reliabilityScore(98.5)
                    .isAvailable(true)
                    .preferredFoodCategories("COOKED_MEAL, GROCERIES")
                    .currentActiveDeliveries(0)
                    .verificationStatus("VERIFIED").build());
            case VOLUNTEER -> volunteerProfileRepository.save(
                    VolunteerProfile.builder().user(savedUser)
                    .address(address)
                    .latitude(28.6150)
                    .longitude(77.2050)
                    .serviceRadius(15.0)
                    .isAvailable(true)
                    .currentActiveTasks(0)
                    .completedDeliveries(10)
                    .reliabilityScore(99.0)
                    .averageDeliveryTimeMinutes(30)
                    .verified(true).build());
            default -> {}
        }

        log.info("Created default {} account: {}", role, email);
    }
}
