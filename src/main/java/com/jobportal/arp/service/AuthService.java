package com.jobportal.arp.service;

import com.jobportal.arp.model.AccountType;
import com.jobportal.arp.model.User;
import com.jobportal.arp.repository.UserRepository;
import com.jobportal.arp.security.PasswordHasher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordHasher passwordHasher;

    public AuthService(UserRepository userRepository, PasswordHasher passwordHasher) {
        this.userRepository = userRepository;
        this.passwordHasher = passwordHasher;
    }

    @Transactional
    public User registerSeeker(
            String firstName,
            String lastName,
            String email,
            String phone,
            String category,
            String password,
            String confirmPassword) {
        if (password == null || !password.equals(confirmPassword)) {
            throw new RuntimeException("Passwords do not match.");
        }
        String normalized = email == null ? "" : email.trim().toLowerCase();
        if (normalized.isEmpty()) {
            throw new RuntimeException("Email is required.");
        }
        if (userRepository.existsByEmailIgnoreCase(normalized)) {
            throw new RuntimeException("An account with this email already exists.");
        }
        User u = new User();
        u.setEmail(normalized);
        u.setPasswordHash(passwordHasher.hash(password));
        u.setAccountType(AccountType.JOB_SEEKER);
        u.setFirstName(trimOrNull(firstName));
        u.setLastName(trimOrNull(lastName));
        u.setPhone(trimOrNull(phone));
        u.setCategory(trimOrNull(category));
        return userRepository.save(u);
    }

    @Transactional
    public User registerCompany(
            String companyName,
            String industry,
            String contactName,
            String phone,
            String email,
            String location,
            String password,
            String confirmPassword) {
        if (password == null || !password.equals(confirmPassword)) {
            throw new RuntimeException("Passwords do not match.");
        }
        String normalized = email == null ? "" : email.trim().toLowerCase();
        if (normalized.isEmpty()) {
            throw new RuntimeException("Email is required.");
        }
        if (userRepository.existsByEmailIgnoreCase(normalized)) {
            throw new RuntimeException("An account with this email already exists.");
        }
        User u = new User();
        u.setEmail(normalized);
        u.setPasswordHash(passwordHasher.hash(password));
        u.setAccountType(AccountType.COMPANY);
        u.setCompanyName(trimOrNull(companyName));
        u.setIndustry(trimOrNull(industry));
        u.setContactName(trimOrNull(contactName));
        u.setPhone(trimOrNull(phone));
        u.setLocation(trimOrNull(location));
        return userRepository.save(u);
    }

    public User authenticateUser(String email, String rawPassword) {
        if (email == null || email.trim().isEmpty()) {
            throw new RuntimeException("Login failed");
        }
        if (rawPassword == null || rawPassword.isEmpty()) {
            throw new RuntimeException("Login failed");
        }
        String normalized = email.trim().toLowerCase();
        User u =
                userRepository
                        .findByEmailIgnoreCase(normalized)
                        .orElseThrow(() -> new RuntimeException("Login failed"));
        if (!passwordHasher.matches(rawPassword, u.getPasswordHash())) {
            throw new RuntimeException("Login failed");
        }
        return u;
    }

    private static String trimOrNull(String s) {
        if (s == null) {
            return null;
        }
        String t = s.trim();
        return t.isEmpty() ? null : t;
    }
}
