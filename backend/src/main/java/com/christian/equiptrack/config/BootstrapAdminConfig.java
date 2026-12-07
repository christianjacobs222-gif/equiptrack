package com.christian.equiptrack.config;

import com.christian.equiptrack.model.Role;
import com.christian.equiptrack.model.UserAccount;
import com.christian.equiptrack.repository.UserAccountRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class BootstrapAdminConfig {

    @Bean
    CommandLineRunner bootstrapAdministrator(
        UserAccountRepository users,
        PasswordEncoder passwordEncoder,
        @Value("${app.bootstrap-admin.email:}") String email,
        @Value("${app.bootstrap-admin.name:Initial Administrator}") String name,
        @Value("${app.bootstrap-admin.password:}") String password) {
        return args -> {
            if (users.count() > 0 || email.isBlank() || password.isBlank()) {
                return;
            }
            if (password.length() < 10) {
                throw new IllegalStateException("BOOTSTRAP_ADMIN_PASSWORD must contain at least 10 characters.");
            }
            users.save(new UserAccount(email.trim(), name.trim(), passwordEncoder.encode(password), Role.ADMIN));
        };
    }
}

