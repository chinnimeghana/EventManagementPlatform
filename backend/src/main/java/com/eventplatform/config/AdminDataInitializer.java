package com.eventplatform.config;

import com.eventplatform.entity.AdminUser;
import com.eventplatform.repository.AdminUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
public class AdminDataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminDataInitializer.class);

    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final String seedName;
    private final String seedEmail;
    private final String seedPassword;

    public AdminDataInitializer(
            AdminUserRepository adminUserRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.seed-name:}") String seedName,
            @Value("${app.admin.seed-email:}") String seedEmail,
            @Value("${app.admin.seed-password:}") String seedPassword) {
        this.adminUserRepository = adminUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedName = seedName;
        this.seedEmail = seedEmail;
        this.seedPassword = seedPassword;
    }

    @Override
    public void run(String... args) {
        if (!StringUtils.hasText(seedEmail) || !StringUtils.hasText(seedPassword)) {
            log.info("Admin seed credentials not configured via environment; skipping admin auto-seed.");
            return;
        }
        if (adminUserRepository.existsByEmailIgnoreCase(seedEmail.trim())) {
            return;
        }
        AdminUser admin = new AdminUser();
        admin.setName(StringUtils.hasText(seedName) ? seedName.trim() : "Platform Administrator");
        admin.setEmail(seedEmail.trim().toLowerCase());
        admin.setPasswordHash(passwordEncoder.encode(seedPassword));
        admin.setActive(true);
        adminUserRepository.save(admin);
        log.info("Seeded initial platform administrator account for {}", admin.getEmail());
    }
}
