package com.christian.equiptrack.service;

import com.christian.equiptrack.dto.ApiDtos.MaintenanceRequest;
import com.christian.equiptrack.dto.ApiDtos.MaintenanceResponse;
import com.christian.equiptrack.exception.ConflictException;
import com.christian.equiptrack.exception.ResourceNotFoundException;
import com.christian.equiptrack.model.Equipment;
import com.christian.equiptrack.model.EquipmentStatus;
import com.christian.equiptrack.model.MaintenanceLog;
import com.christian.equiptrack.repository.EquipmentRepository;
import com.christian.equiptrack.repository.MaintenanceLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MaintenanceService {

    private final MaintenanceLogRepository logs;
    private final EquipmentRepository equipment;

    public MaintenanceService(MaintenanceLogRepository logs, EquipmentRepository equipment) {
        this.logs = logs;
        this.equipment = equipment;
    }

    @Transactional(readOnly = true)
    public List<MaintenanceResponse> list(Long equipmentId) {
        List<MaintenanceLog> records = equipmentId == null
            ? logs.findAllByOrderByPerformedDateDesc()
            : logs.findByEquipmentIdOrderByPerformedDateDesc(equipmentId);
        return records.stream().map(DtoMapper::maintenance).toList();
    }

    @Transactional
    public MaintenanceResponse create(MaintenanceRequest request) {
        if (request.nextDueDate() != null && request.nextDueDate().isBefore(request.performedDate())) {
            throw new IllegalArgumentException("The next maintenance date cannot be before the service date.");
        }
        Equipment item = equipment.findByIdForUpdate(request.equipmentId())
            .orElseThrow(() -> new ResourceNotFoundException("Equipment item not found."));
        if (item.getStatus() == EquipmentStatus.CHECKED_OUT) {
            throw new ConflictException("Checked-out equipment must be returned before recording maintenance.");
        }

        MaintenanceLog log = new MaintenanceLog(item, request.type(), request.performedDate(),
            request.nextDueDate(), request.performedBy().trim(), request.notes().trim(), request.cost());
        item.setLastMaintenanceDate(request.performedDate());
        item.setNextMaintenanceDate(request.nextDueDate());
        if (item.getStatus() == EquipmentStatus.MAINTENANCE) {
            item.setStatus(EquipmentStatus.AVAILABLE);
        }
        equipment.save(item);
        return DtoMapper.maintenance(logs.save(log));
    }
}

