package com.christian.equiptrack.repository;

import com.christian.equiptrack.model.MaintenanceLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MaintenanceLogRepository extends JpaRepository<MaintenanceLog, Long> {
    List<MaintenanceLog> findAllByOrderByPerformedDateDesc();
    List<MaintenanceLog> findByEquipmentIdOrderByPerformedDateDesc(Long equipmentId);
    boolean existsByEquipmentId(Long equipmentId);
}
