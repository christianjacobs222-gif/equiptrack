package com.christian.equiptrack.service;

import com.christian.equiptrack.dto.ApiDtos.ReportResponse;
import com.christian.equiptrack.model.CheckoutRecord;
import com.christian.equiptrack.model.Equipment;
import com.christian.equiptrack.model.MaintenanceLog;
import com.christian.equiptrack.repository.CheckoutRecordRepository;
import com.christian.equiptrack.repository.EquipmentRepository;
import com.christian.equiptrack.repository.MaintenanceLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
public class ReportService {

    private final EquipmentRepository equipment;
    private final CheckoutRecordRepository checkouts;
    private final MaintenanceLogRepository maintenance;

    public ReportService(EquipmentRepository equipment, CheckoutRecordRepository checkouts,
                         MaintenanceLogRepository maintenance) {
        this.equipment = equipment;
        this.checkouts = checkouts;
        this.maintenance = maintenance;
    }

    @Transactional(readOnly = true)
    public ReportResponse generate(String type) {
        return switch (type.toLowerCase()) {
            case "equipment" -> equipmentReport();
            case "checkouts" -> checkoutReport();
            case "maintenance" -> maintenanceReport();
            default -> throw new IllegalArgumentException("Report type must be equipment, checkouts, or maintenance.");
        };
    }

    private ReportResponse equipmentReport() {
        List<String> columns = List.of("Asset Tag", "Equipment", "Category", "Status", "Location",
            "Purchase Value", "Next Maintenance", "Last Updated");
        List<List<String>> rows = equipment.findAll().stream()
            .sorted((left, right) -> left.getAssetTag().compareToIgnoreCase(right.getAssetTag()))
            .map(this::equipmentRow)
            .toList();
        return new ReportResponse("Equipment Inventory Report", Instant.now(), columns, rows);
    }

    private ReportResponse checkoutReport() {
        List<String> columns = List.of("Asset Tag", "Equipment", "Custodian", "Status", "Checked Out",
            "Due", "Returned");
        List<List<String>> rows = checkouts.findAllByOrderByCheckedOutAtDesc().stream()
            .map(this::checkoutRow)
            .toList();
        return new ReportResponse("Equipment Checkout History Report", Instant.now(), columns, rows);
    }

    private ReportResponse maintenanceReport() {
        List<String> columns = List.of("Asset Tag", "Equipment", "Service Type", "Performed Date",
            "Next Due", "Performed By", "Cost");
        List<List<String>> rows = maintenance.findAllByOrderByPerformedDateDesc().stream()
            .map(this::maintenanceRow)
            .toList();
        return new ReportResponse("Equipment Maintenance History Report", Instant.now(), columns, rows);
    }

    private List<String> equipmentRow(Equipment item) {
        return List.of(item.getAssetTag(), item.getName(), item.getCategory(), item.getStatus().name(),
            item.getLocation(), money(item.getPurchaseValue()), date(item.getNextMaintenanceDate()),
            instant(item.getUpdatedAt()));
    }

    private List<String> checkoutRow(CheckoutRecord record) {
        return List.of(record.getEquipment().getAssetTag(), record.getEquipment().getName(),
            record.getUser().getFullName(), record.getStatus().name(), instant(record.getCheckedOutAt()),
            instant(record.getDueAt()), instant(record.getReturnedAt()));
    }

    private List<String> maintenanceRow(MaintenanceLog log) {
        return List.of(log.getEquipment().getAssetTag(), log.getEquipment().getName(), log.getType().name(),
            date(log.getPerformedDate()), date(log.getNextDueDate()), log.getPerformedBy(), money(log.getCost()));
    }

    private String money(BigDecimal value) {
        return value == null ? "" : value.toPlainString();
    }

    private String date(LocalDate value) {
        return value == null ? "" : value.toString();
    }

    private String instant(Instant value) {
        return value == null ? "" : value.toString();
    }
}

