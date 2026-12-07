package com.christian.equiptrack.config;

import com.christian.equiptrack.model.Equipment;
import com.christian.equiptrack.model.EquipmentStatus;
import com.christian.equiptrack.model.MaintenanceLog;
import com.christian.equiptrack.model.MaintenanceType;
import com.christian.equiptrack.model.Role;
import com.christian.equiptrack.model.UserAccount;
import com.christian.equiptrack.repository.EquipmentRepository;
import com.christian.equiptrack.repository.MaintenanceLogRepository;
import com.christian.equiptrack.repository.UserAccountRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Configuration
@Profile("!prod")
public class DemoDataConfig {

    @Bean
    @ConditionalOnProperty(name = "app.demo-data-enabled", havingValue = "true")
    CommandLineRunner seedDemoData(UserAccountRepository users, EquipmentRepository equipment,
                                   MaintenanceLogRepository maintenance, PasswordEncoder passwordEncoder) {
        return args -> {
            if (users.count() == 0) {
                users.save(new UserAccount("admin@equiptrack.local", "Avery Admin",
                    passwordEncoder.encode("Admin123!"), Role.ADMIN));
                users.save(new UserAccount("user@equiptrack.local", "Sam Rivera",
                    passwordEncoder.encode("User123!"), Role.USER));
            }

            if (equipment.count() == 0) {
                LocalDate today = LocalDate.now();
                Equipment camera = item("CAM-001", "Sony FX6 Cinema Camera", "Camera",
                    "SN-FX6-10482", "Media Vault A", "Full-frame cinema camera kit",
                    new BigDecimal("5999.00"), today.minusYears(2), today.minusMonths(5), today.plusDays(8));
                Equipment drone = item("DRN-014", "DJI Matrice 350 RTK", "Drone",
                    "SN-M350-7781", "Flight Locker", "Enterprise inspection drone",
                    new BigDecimal("12800.00"), today.minusYears(1), today.minusMonths(2), today.plusDays(65));
                Equipment scanner = item("SCN-022", "Leica BLK360 Scanner", "Surveying",
                    "SN-BLK-3380", "Survey Cage", "High-precision laser scanner",
                    new BigDecimal("21800.00"), today.minusYears(3), today.minusMonths(11), today.minusDays(3));
                Equipment laptop = item("LPT-041", "Dell Precision 7680", "Computing",
                    "SN-DP7680-544", "IT Cabinet 2", "Mobile engineering workstation",
                    new BigDecimal("4899.00"), today.minusMonths(10), today.minusMonths(4), today.plusDays(25));
                Equipment thermal = item("THM-008", "FLIR T865 Thermal Camera", "Inspection",
                    "SN-T865-1890", "Inspection Bay", "High-resolution thermal imaging kit",
                    new BigDecimal("15999.00"), today.minusYears(2), today.minusMonths(6), today.plusDays(120));
                Equipment projector = item("PRJ-017", "Epson Pro L1505UH", "Presentation",
                    "SN-EP1505-027", "AV Storage", "Large-venue laser projector",
                    new BigDecimal("11400.00"), today.minusYears(4), today.minusMonths(8), today.plusDays(15));
                List<Equipment> saved = equipment.saveAll(List.of(camera, drone, scanner, laptop, thermal, projector));

                Equipment servicedCamera = saved.get(0);
                maintenance.save(new MaintenanceLog(servicedCamera, MaintenanceType.PREVENTIVE,
                    today.minusMonths(5), today.plusDays(8), "Morgan Lee", "Cleaned sensor and verified lens mount calibration.",
                    new BigDecimal("285.00")));
                Equipment overdueScanner = saved.get(2);
                maintenance.save(new MaintenanceLog(overdueScanner, MaintenanceType.CALIBRATION,
                    today.minusMonths(11), today.minusDays(3), "Precision Metrology Inc.",
                    "Annual factory calibration and accuracy certification.", new BigDecimal("925.00")));
            }
        };
    }

    private Equipment item(String assetTag, String name, String category, String serialNumber,
                           String location, String description, BigDecimal value, LocalDate purchaseDate,
                           LocalDate lastMaintenance, LocalDate nextMaintenance) {
        Equipment item = new Equipment();
        item.setAssetTag(assetTag);
        item.setName(name);
        item.setCategory(category);
        item.setSerialNumber(serialNumber);
        item.setLocation(location);
        item.setDescription(description);
        item.setConditionNotes("Good condition; all accessories present.");
        item.setStatus(EquipmentStatus.AVAILABLE);
        item.setPurchaseValue(value);
        item.setPurchaseDate(purchaseDate);
        item.setLastMaintenanceDate(lastMaintenance);
        item.setNextMaintenanceDate(nextMaintenance);
        return item;
    }
}
