package com.christian.equiptrack.service;

import com.christian.equiptrack.dto.ApiDtos.CheckoutResponse;
import com.christian.equiptrack.dto.ApiDtos.EquipmentResponse;
import com.christian.equiptrack.dto.ApiDtos.MaintenanceResponse;
import com.christian.equiptrack.dto.ApiDtos.ReservationResponse;
import com.christian.equiptrack.dto.ApiDtos.UserResponse;
import com.christian.equiptrack.model.CheckoutRecord;
import com.christian.equiptrack.model.Equipment;
import com.christian.equiptrack.model.MaintenanceLog;
import com.christian.equiptrack.model.Reservation;
import com.christian.equiptrack.model.UserAccount;

public final class DtoMapper {

    private DtoMapper() {
    }

    public static EquipmentResponse equipment(Equipment item) {
        return new EquipmentResponse(item.getId(), item.getAssetTag(), item.getName(), item.getCategory(),
            item.getSerialNumber(), item.getLocation(), item.getDescription(), item.getConditionNotes(),
            item.getStatus(), item.getPurchaseDate(), item.getPurchaseValue(), item.getLastMaintenanceDate(),
            item.getNextMaintenanceDate(), item.getVersion(), item.getCreatedAt(), item.getUpdatedAt());
    }

    public static ReservationResponse reservation(Reservation reservation) {
        return new ReservationResponse(reservation.getId(), reservation.getEquipment().getId(),
            reservation.getEquipment().getName(), reservation.getEquipment().getAssetTag(),
            reservation.getUser().getId(), reservation.getUser().getFullName(), reservation.getStartDate(),
            reservation.getEndDate(), reservation.getPurpose(), reservation.getStatus(), reservation.getCreatedAt());
    }

    public static CheckoutResponse checkout(CheckoutRecord checkout) {
        return new CheckoutResponse(checkout.getId(), checkout.getEquipment().getId(),
            checkout.getEquipment().getName(), checkout.getEquipment().getAssetTag(), checkout.getUser().getId(),
            checkout.getUser().getFullName(), checkout.getReservation() == null ? null : checkout.getReservation().getId(),
            checkout.getCheckedOutAt(), checkout.getDueAt(), checkout.getReturnedAt(), checkout.getCheckoutCondition(),
            checkout.getReturnCondition(), checkout.getStatus());
    }

    public static MaintenanceResponse maintenance(MaintenanceLog log) {
        return new MaintenanceResponse(log.getId(), log.getEquipment().getId(), log.getEquipment().getName(),
            log.getEquipment().getAssetTag(), log.getType(), log.getPerformedDate(), log.getNextDueDate(),
            log.getPerformedBy(), log.getNotes(), log.getCost());
    }

    public static UserResponse user(UserAccount user) {
        return new UserResponse(user.getId(), user.getEmail(), user.getFullName(), user.getRole(),
            user.isEnabled(), user.getCreatedAt());
    }
}

