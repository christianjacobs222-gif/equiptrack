package com.christian.equiptrack.service;

import com.christian.equiptrack.dto.ApiDtos.CheckoutRequest;
import com.christian.equiptrack.dto.ApiDtos.CheckoutResponse;
import com.christian.equiptrack.dto.ApiDtos.ReturnRequest;
import com.christian.equiptrack.exception.ConflictException;
import com.christian.equiptrack.exception.ResourceNotFoundException;
import com.christian.equiptrack.model.CheckoutRecord;
import com.christian.equiptrack.model.CheckoutStatus;
import com.christian.equiptrack.model.Equipment;
import com.christian.equiptrack.model.EquipmentStatus;
import com.christian.equiptrack.model.Reservation;
import com.christian.equiptrack.model.ReservationStatus;
import com.christian.equiptrack.model.Role;
import com.christian.equiptrack.model.UserAccount;
import com.christian.equiptrack.repository.CheckoutRecordRepository;
import com.christian.equiptrack.repository.EquipmentRepository;
import com.christian.equiptrack.repository.ReservationRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;

@Service
public class CheckoutService {

    private static final List<CheckoutStatus> ACTIVE_STATUSES =
        List.of(CheckoutStatus.ACTIVE, CheckoutStatus.OVERDUE);
    private static final List<ReservationStatus> BLOCKING_RESERVATIONS =
        List.of(ReservationStatus.CONFIRMED, ReservationStatus.FULFILLED);

    private final CheckoutRecordRepository checkouts;
    private final ReservationRepository reservations;
    private final EquipmentRepository equipment;
    private final UserContext userContext;

    public CheckoutService(CheckoutRecordRepository checkouts, ReservationRepository reservations,
                           EquipmentRepository equipment, UserContext userContext) {
        this.checkouts = checkouts;
        this.reservations = reservations;
        this.equipment = equipment;
        this.userContext = userContext;
    }

    @Transactional
    public List<CheckoutResponse> list() {
        UserAccount actor = userContext.currentUser();
        List<CheckoutRecord> records = actor.getRole() == Role.ADMIN
            ? checkouts.findAllByOrderByCheckedOutAtDesc()
            : checkouts.findByUserIdOrderByCheckedOutAtDesc(actor.getId());
        Instant now = Instant.now();
        records.stream()
            .filter(record -> record.getStatus() == CheckoutStatus.ACTIVE && record.getDueAt().isBefore(now))
            .forEach(CheckoutRecord::markOverdue);
        return records.stream().map(DtoMapper::checkout).toList();
    }

    @Transactional
    public CheckoutResponse checkout(CheckoutRequest request) {
        UserAccount actor = userContext.currentUser();
        Reservation reservation = reservations.findById(request.reservationId())
            .orElseThrow(() -> new ResourceNotFoundException("Reservation not found."));
        requireOwnerOrAdmin(actor, reservation.getUser());

        LocalDate today = LocalDate.now();
        if (reservation.getStatus() != ReservationStatus.CONFIRMED) {
            throw new ConflictException("This reservation cannot be checked out.");
        }
        if (today.isBefore(reservation.getStartDate()) || today.isAfter(reservation.getEndDate())) {
            throw new ConflictException("Equipment can only be checked out during its reservation dates.");
        }
        Instant now = Instant.now();
        Instant reservationEnd = reservation.getEndDate().plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant();
        if (!request.dueAt().isAfter(now) || request.dueAt().isAfter(reservationEnd)) {
            throw new IllegalArgumentException("The due time must be in the future and within the reservation period.");
        }

        Equipment item = equipment.findByIdForUpdate(reservation.getEquipment().getId())
            .orElseThrow(() -> new ResourceNotFoundException("Equipment item not found."));
        if (item.getStatus() != EquipmentStatus.AVAILABLE && item.getStatus() != EquipmentStatus.RESERVED) {
            throw new ConflictException("This equipment is not available for checkout.");
        }
        if (checkouts.findFirstByEquipmentIdAndStatusIn(item.getId(), ACTIVE_STATUSES).isPresent()) {
            throw new ConflictException("This equipment already has an active checkout.");
        }

        CheckoutRecord checkout = new CheckoutRecord(item, reservation.getUser(), reservation, now,
            request.dueAt(), request.checkoutCondition().trim());
        item.setStatus(EquipmentStatus.CHECKED_OUT);
        reservation.setStatus(ReservationStatus.FULFILLED);
        equipment.save(item);
        reservations.save(reservation);
        return DtoMapper.checkout(checkouts.save(checkout));
    }

    @Transactional
    public CheckoutResponse returnItem(Long id, ReturnRequest request) {
        UserAccount actor = userContext.currentUser();
        CheckoutRecord checkout = checkouts.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Checkout record not found."));
        requireOwnerOrAdmin(actor, checkout.getUser());
        if (checkout.getStatus() == CheckoutStatus.RETURNED) {
            throw new ConflictException("This equipment has already been returned.");
        }

        Equipment item = equipment.findByIdForUpdate(checkout.getEquipment().getId())
            .orElseThrow(() -> new ResourceNotFoundException("Equipment item not found."));
        checkout.markReturned(Instant.now(), request.returnCondition().trim());
        item.setConditionNotes(request.returnCondition().trim());

        Long completedReservationId = checkout.getReservation() == null ? null : checkout.getReservation().getId();
        boolean reservedToday = reservations.hasConflict(item.getId(), LocalDate.now(), LocalDate.now(),
            BLOCKING_RESERVATIONS, completedReservationId);
        item.setStatus(reservedToday ? EquipmentStatus.RESERVED : EquipmentStatus.AVAILABLE);
        equipment.save(item);
        return DtoMapper.checkout(checkouts.save(checkout));
    }

    private void requireOwnerOrAdmin(UserAccount actor, UserAccount owner) {
        if (actor.getRole() != Role.ADMIN && !owner.getId().equals(actor.getId())) {
            throw new AccessDeniedException("Checkout belongs to another user.");
        }
    }
}

