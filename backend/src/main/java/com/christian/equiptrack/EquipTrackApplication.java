package com.christian.equiptrack;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class EquipTrackApplication {

    public static void main(String[] args) {
        SpringApplication.run(EquipTrackApplication.class, args);
    }
}

