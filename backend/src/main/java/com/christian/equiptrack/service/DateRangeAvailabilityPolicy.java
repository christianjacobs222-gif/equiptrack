package com.christian.equiptrack.service;

import com.christian.equiptrack.model.Equipment;
import com.christian.equiptrack.model.EquipmentStatus;
import com.christian.equiptrack.model.ReservationStatus;
import com.christian.equiptrack.repository.ReservationRepository;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class DateRangeAvailabilityPolicy implements AvailabilityPolicy {

    private static final List<ReservationStatus> BLOCKING_RESERVATIONS =
        List.of(ReservationStatus.CONFIRMED, ReservationStatus.FULFILLED);

    private final ReservationRepository reservations;

    public DateRangeAvailabilityPolicy(ReservationRepository reservations) {
        this.reservations = reservations;
    }

    @Override
    public boolean isAvailable(Equipment item, LocalDate from, LocalDate to) {
        if (item.getStatus() == EquipmentStatus.MAINTENANCE
            || item.getStatus() == EquipmentStatus.DECOMMISSIONED
            || item.getStatus() == EquipmentStatus.CHECKED_OUT) {
            return false;
        }
        return !reservations.hasConflict(item.getId(), from, to, BLOCKING_RESERVATIONS, null);
    }
}

