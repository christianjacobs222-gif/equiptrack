package com.christian.equiptrack.dto;

import com.christian.equiptrack.model.CheckoutStatus;
import com.christian.equiptrack.model.EquipmentStatus;
import com.christian.equiptrack.model.MaintenanceType;
import com.christian.equiptrack.model.ReservationStatus;
import com.christian.equiptrack.model.Role;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public final class ApiDtos {

    private ApiDtos() {
    }

    public record LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password
    ) {
    }

    public record LoginResponse(
        String token,
        Long userId,
        String email,
        String fullName,
        Role role
    ) {
    }

    public record EquipmentRequest(
        @NotBlank @Size(max = 60) String assetTag,
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Size(max = 80) String category,
        @Size(max = 120) String serialNumber,
        @NotBlank @Size(max = 100) String location,
        @Size(max = 1000) String description,
        @Size(max = 1000) String conditionNotes,
        @NotNull EquipmentStatus status,
        LocalDate purchaseDate,
        @DecimalMin(value = "0.0", inclusive = true) BigDecimal purchaseValue,
        LocalDate lastMaintenanceDate,
        LocalDate nextMaintenanceDate
    ) {
    }

    public record EquipmentResponse(
        Long id,
        String assetTag,
        String name,
        String category,
        String serialNumber,
        String location,
        String description,
        String conditionNotes,
        EquipmentStatus status,
        LocalDate purchaseDate,
        BigDecimal purchaseValue,
        LocalDate lastMaintenanceDate,
        LocalDate nextMaintenanceDate,
        Long version,
        Instant createdAt,
        Instant updatedAt
    ) {
    }

    public record ReservationRequest(
        @NotNull Long equipmentId,
        @NotNull @FutureOrPresent LocalDate startDate,
        @NotNull @FutureOrPresent LocalDate endDate,
        @NotBlank @Size(max = 500) String purpose
    ) {
    }

    public record ReservationResponse(
        Long id,
        Long equipmentId,
        String equipmentName,
        String assetTag,
        Long userId,
        String userName,
        LocalDate startDate,
        LocalDate endDate,
        String purpose,
        ReservationStatus status,
        Instant createdAt
    ) {
    }

    public record CheckoutRequest(
        @NotNull Long reservationId,
        @NotNull Instant dueAt,
        @NotBlank @Size(max = 800) String checkoutCondition
    ) {
    }

    public record ReturnRequest(
        @NotBlank @Size(max = 800) String returnCondition
    ) {
    }

    public record CheckoutResponse(
        Long id,
        Long equipmentId,
        String equipmentName,
        String assetTag,
        Long userId,
        String userName,
        Long reservationId,
        Instant checkedOutAt,
        Instant dueAt,
        Instant returnedAt,
        String checkoutCondition,
        String returnCondition,
        CheckoutStatus status
    ) {
    }

    public record MaintenanceRequest(
        @NotNull Long equipmentId,
        @NotNull MaintenanceType type,
        @NotNull LocalDate performedDate,
        LocalDate nextDueDate,
        @NotBlank @Size(max = 120) String performedBy,
        @NotBlank @Size(max = 1200) String notes,
        @DecimalMin(value = "0.0", inclusive = true) BigDecimal cost
    ) {
    }

    public record MaintenanceResponse(
        Long id,
        Long equipmentId,
        String equipmentName,
        String assetTag,
        MaintenanceType type,
        LocalDate performedDate,
        LocalDate nextDueDate,
        String performedBy,
        String notes,
        BigDecimal cost
    ) {
    }

    public record UserCreateRequest(
        @NotBlank @Email @Size(max = 150) String email,
        @NotBlank @Size(max = 120) String fullName,
        @NotBlank @Size(min = 10, max = 100) String password,
        @NotNull Role role
    ) {
    }

    public record UserUpdateRequest(
        @NotBlank @Size(max = 120) String fullName,
        @NotNull Role role,
        boolean enabled,
        @Size(min = 10, max = 100) String password
    ) {
    }

    public record UserResponse(
        Long id,
        String email,
        String fullName,
        Role role,
        boolean enabled,
        Instant createdAt
    ) {
    }

    public record DashboardResponse(
        long totalEquipment,
        Map<EquipmentStatus, Long> equipmentByStatus,
        long activeCheckouts,
        long overdueCheckouts,
        long upcomingReservations,
        List<EquipmentResponse> maintenanceAlerts,
        List<CheckoutResponse> recentCheckouts
    ) {
    }

    public record ReportResponse(
        String title,
        Instant generatedAt,
        List<String> columns,
        List<List<String>> rows
    ) {
    }
}
