package com.foodrescue.service;

import com.foodrescue.dto.AuthRequest;
import com.foodrescue.dto.AuthResponse;
import com.foodrescue.dto.RegisterRequest;
import com.foodrescue.entity.*;
import com.foodrescue.repository.DonorProfileRepository;
import com.foodrescue.repository.RecipientProfileRepository;
import com.foodrescue.repository.UserRepository;
import com.foodrescue.repository.VolunteerProfileRepository;
import com.foodrescue.security.CustomUserDetails;
import com.foodrescue.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final DonorProfileRepository donorProfileRepository;
    private final RecipientProfileRepository recipientProfileRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final PasswordEncoder encoder;
    private final JwtUtil jwtUtil;

    @Transactional
    public void registerUser(RegisterRequest signUpRequest) {
        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            throw new RuntimeException("Error: Email is already in use!");
        }
        
        if (signUpRequest.getRole() == Role.ADMIN) {
            throw new RuntimeException("Error: Cannot register as ADMIN!");
        }

        // Create new user's account
        User user = User.builder()
                .name(signUpRequest.getName())
                .email(signUpRequest.getEmail())
                .password(encoder.encode(signUpRequest.getPassword()))
                .phone(signUpRequest.getPhone())
                .role(signUpRequest.getRole())
                .enabled(true)
                .build();

        User savedUser = userRepository.save(user);
        
        // Create corresponding profile based on role
        if (savedUser.getRole() == Role.DONOR) {
            DonorProfile profile = DonorProfile.builder()
                    .user(savedUser)
                    .verificationStatus("PENDING")
                    .build();
            donorProfileRepository.save(profile);
        } else if (savedUser.getRole() == Role.RECIPIENT) {
            RecipientProfile profile = RecipientProfile.builder()
                    .user(savedUser)
                    .verificationStatus("PENDING")
                    .build();
            recipientProfileRepository.save(profile);
        } else if (savedUser.getRole() == Role.VOLUNTEER) {
            VolunteerProfile profile = VolunteerProfile.builder()
                    .user(savedUser)
                    .verified(false)
                    .build();
            volunteerProfileRepository.save(profile);
        }
    }

    public AuthResponse authenticateUser(AuthRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtil.generateJwtToken(authentication);
        
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

        return AuthResponse.builder()
                .token(jwt)
                .type("Bearer")
                .id(userDetails.getId())
                .name(userDetails.getName())
                .email(userDetails.getEmail())
                .role(userDetails.getAuthorities().iterator().next().getAuthority().replace("ROLE_", ""))
                .build();
    }
}
