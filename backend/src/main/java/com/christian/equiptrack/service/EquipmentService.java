package com.christian.equiptrack.service;

import com.christian.equiptrack.dto.ApiDtos.EquipmentRequest;
import com.christian.equiptrack.dto.ApiDtos.EquipmentResponse;
import com.christian.equiptrack.exception.ConflictException;
import com.christian.equiptrack.exception.ResourceNotFoundException;
import com.christian.equiptrack.model.Equipment;
import com.christian.equiptrack.model.EquipmentStatus;
import com.christian.equiptrack.repository.CheckoutRecordRepository;
import com.christian.equiptrack.repository.EquipmentRepository;
import com.christian.equiptrack.repository.MaintenanceLogRepository;
import com.christian.equiptrack.repository.ReservationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class EquipmentService {

    private final EquipmentRepository equipment;
    private final ReservationRepository reservations;
    private final CheckoutRecordRepository checkouts;
    private final MaintenanceLogRepository maintenanceLogs;
    private final AvailabilityPolicy availabilityPolicy;

    public EquipmentService(EquipmentRepository equipment, ReservationRepository reservations,
                            CheckoutRecordRepository checkouts, MaintenanceLogRepository maintenanceLogs,
                            AvailabilityPolicy availabilityPolicy) {
        this.equipment = equipment;
        this.reservations = reservations;
        this.checkouts = checkouts;
        this.maintenanceLogs = maintenanceLogs;
        this.availabilityPolicy = availabilityPolicy;
    }

    @Transactional(readOnly = true)
    public List<EquipmentResponse> search(String query, EquipmentStatus status,
                                          LocalDate availableFrom, LocalDate availableTo) {
        String normalizedQuery = query == null || query.isBlank() ? null : query.trim();
        if ((availableFrom == null) != (availableTo == null)) {
            throw new IllegalArgumentException("Both availableFrom and availableTo are required for date searches.");
        }
        if (availableFrom != null && availableTo.isBefore(availableFrom)) {
            throw new IllegalArgumentException("The availability end date cannot be before the start date.");
        }

        return equipment.search(normalizedQuery, status).stream()
            .filter(item -> availableFrom == null || availabilityPolicy.isAvailable(item, availableFrom, availableTo))
            .map(DtoMapper::equipment)
            .toList();
    }

    @Transactional(readOnly = true)
    public EquipmentResponse get(Long id) {
        return DtoMapper.equipment(find(id));
    }

    @Transactional
    public EquipmentResponse create(EquipmentRequest request) {
        if (equipment.existsByAssetTagIgnoreCase(request.assetTag())) {
            throw new ConflictException("An item with asset tag " + request.assetTag() + " already exists.");
        }
        if (request.status() == EquipmentStatus.RESERVED || request.status() == EquipmentStatus.CHECKED_OUT) {
            throw new ConflictException("Reserved and checked-out statuses are managed by their workflows.");
        }
        Equipment item = new Equipment();
        copy(item, request);
        return DtoMapper.equipment(equipment.save(item));
    }

    @Transactional
    public EquipmentResponse update(Long id, EquipmentRequest request) {
        Equipment item = equipment.findByIdForUpdate(id)
            .orElseThrow(() -> new ResourceNotFoundException("Equipment item not found."));
        if (equipment.existsByAssetTagIgnoreCaseAndIdNot(request.assetTag(), id)) {
            throw new ConflictException("An item with asset tag " + request.assetTag() + " already exists.");
        }
        if ((item.getStatus() == EquipmentStatus.CHECKED_OUT || item.getStatus() == EquipmentStatus.RESERVED)
            && request.status() != item.getStatus()) {
            throw new ConflictException("Complete or cancel the active equipment workflow before changing its status.");
        }
        if ((request.status() == EquipmentStatus.CHECKED_OUT || request.status() == EquipmentStatus.RESERVED)
            && request.status() != item.getStatus()) {
            throw new ConflictException("Reserved and checked-out statuses are managed by their workflows.");
        }
        copy(item, request);
        return DtoMapper.equipment(equipment.save(item));
    }

    @Transactional
    public void delete(Long id) {
        Equipment item = equipment.findByIdForUpdate(id)
            .orElseThrow(() -> new ResourceNotFoundException("Equipment item not found."));
        if (reservations.existsByEquipmentId(id) || checkouts.existsByEquipmentId(id)
            || maintenanceLogs.existsByEquipmentId(id)) {
            throw new ConflictException("This item has history and cannot be deleted. Set its status to DECOMMISSIONED instead.");
        }
        equipment.delete(item);
    }

    @Transactional(readOnly = true)
    public List<EquipmentResponse> maintenanceAlerts(int days) {
        if (days < 0 || days > 365) {
            throw new IllegalArgumentException("Maintenance alert range must be between 0 and 365 days.");
        }
        return equipment.findMaintenanceDueThrough(LocalDate.now().plusDays(days)).stream()
            .map(DtoMapper::equipment)
            .toList();
    }

    Equipment find(Long id) {
        return equipment.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Equipment item not found."));
    }

    private void copy(Equipment item, EquipmentRequest request) {
        item.setAssetTag(request.assetTag().trim());
        item.setName(request.name().trim());
        item.setCategory(request.category().trim());
        item.setSerialNumber(trimToNull(request.serialNumber()));
        item.setLocation(request.location().trim());
        item.setDescription(trimToNull(request.description()));
        item.setConditionNotes(trimToNull(request.conditionNotes()));
        item.setStatus(request.status());
        item.setPurchaseDate(request.purchaseDate());
        item.setPurchaseValue(request.purchaseValue());
        item.setLastMaintenanceDate(request.lastMaintenanceDate());
        item.setNextMaintenanceDate(request.nextMaintenanceDate());
    }

    private String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
