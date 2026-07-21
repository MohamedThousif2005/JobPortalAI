package com.aicareer.config;

import com.aicareer.entity.ApprovalStatus;
import com.aicareer.entity.Role;
import com.aicareer.entity.User;
import com.aicareer.repository.ApprovalStatusRepository;
import com.aicareer.repository.RoleRepository;
import com.aicareer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Component
@RequiredArgsConstructor
@Slf4j
public class DatabaseInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final ApprovalStatusRepository approvalStatusRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        log.info("Initializing database schema seeds...");

        // 1. Seed Approval Statuses
        seedApprovalStatus("PENDING");
        seedApprovalStatus("APPROVED");
        seedApprovalStatus("REJECTED");

        // 2. Seed Roles
        seedRole("SUPER_ADMIN");
        seedRole("ADMIN");
        seedRole("RECRUITER");
        seedRole("SEEKER");

        // 3. Seed Default Super Admin Account
        User admin = userRepository.findByEmail("mohamedthousif2005@gmail.com").orElse(null);
        if (admin == null) {
            admin = new User();
            admin.setEmail("mohamedthousif2005@gmail.com");
            admin.setPasswordHash(passwordEncoder.encode("Admin@123"));
            admin.setFirstName("Super");
            admin.setLastName("Admin");
            admin.setPhone("1234567890");
            admin.setIsActive(true);
            admin.setIsBlocked(false);
            admin.setEnabled(true);
            admin.setApproved(true);
            admin.setCreatedAt(LocalDateTime.now());
            admin.setUpdatedAt(LocalDateTime.now());
            admin.setProfileCompletion(100);

            ApprovalStatus approvedStatus = approvalStatusRepository.findByName("APPROVED")
                    .orElseThrow(() -> new RuntimeException("APPROVED status not found"));
            admin.setStatus(approvedStatus);

            Role superAdminRole = roleRepository.findByName("SUPER_ADMIN")
                    .orElseThrow(() -> new RuntimeException("SUPER_ADMIN role not found"));
            Set<Role> roles = new HashSet<>();
            roles.add(superAdminRole);
            admin.setRoles(roles);

            userRepository.save(admin);
            log.info("Successfully seeded default Super Admin: mohamedthousif2005@gmail.com");
        } else {
            boolean updated = false;
            if (admin.getRoles() == null || admin.getRoles().isEmpty()) {
                Role superAdminRole = roleRepository.findByName("SUPER_ADMIN")
                        .orElseThrow(() -> new RuntimeException("SUPER_ADMIN role not found"));
                Set<Role> roles = new HashSet<>();
                roles.add(superAdminRole);
                admin.setRoles(roles);
                updated = true;
            }
            if (admin.getStatus() == null || !"APPROVED".equals(admin.getStatus().getName())) {
                ApprovalStatus approvedStatus = approvalStatusRepository.findByName("APPROVED")
                        .orElseThrow(() -> new RuntimeException("APPROVED status not found"));
                admin.setStatus(approvedStatus);
                updated = true;
            }
            if (updated) {
                userRepository.save(admin);
                log.info("Successfully updated existing Super Admin account with correct roles/status");
            } else {
                log.info("Super Admin already exists and is configured. Seeding skipped.");
            }
        }
    }

    private void seedApprovalStatus(String name) {
        if (!approvalStatusRepository.existsByName(name)) {
            ApprovalStatus status = new ApprovalStatus();
            status.setName(name);
            approvalStatusRepository.save(status);
            log.info("Seeded approval status: {}", name);
        }
    }

    private void seedRole(String name) {
        if (!roleRepository.existsByName(name)) {
            Role role = new Role();
            role.setName(name);
            roleRepository.save(role);
            log.info("Seeded role: {}", name);
        }
    }
}
