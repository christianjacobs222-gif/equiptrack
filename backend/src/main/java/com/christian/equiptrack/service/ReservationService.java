package com.christian.equiptrack.service;

import com.christian.equiptrack.dto.ApiDtos.ReservationRequest;
import com.christian.equiptrack.dto.ApiDtos.ReservationResponse;
import com.christian.equiptrack.exception.ConflictException;
import com.christian.equiptrack.exception.ResourceNotFoundException;
import com.christian.equiptrack.model.Equipment;
import com.christian.equiptrack.model.EquipmentStatus;
import com.christian.equiptrack.model.Reservation;
import com.christian.equiptrack.model.ReservationStatus;
import com.christian.equiptrack.model.Role;
import com.christian.equiptrack.model.UserAccount;
import com.christian.equiptrack.repository.EquipmentRepository;
import com.christian.equiptrack.repository.ReservationRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class ReservationService {

    private static final List<ReservationStatus> BLOCKING =
        List.of(ReservationStatus.CONFIRMED, ReservationStatus.FULFILLED);

    private final ReservationRepository reservations;
    private final EquipmentRepository equipment;
    private final UserContext userContext;

    public ReservationService(ReservationRepository reservations, EquipmentRepository equipment,
                              UserContext userContext) {
        this.reservations = reservations;
        this.equipment = equipment;
        this.userContext = userContext;
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> list() {
        UserAccount actor = userContext.currentUser();
        List<Reservation> records = actor.getRole() == Role.ADMIN
            ? reservations.findAllByOrderByCreatedAtDesc()
            : reservations.findByUserIdOrderByCreatedAtDesc(actor.getId());
        return records.stream().map(DtoMapper::reservation).toList();
    }

    @Transactional
    public ReservationResponse create(ReservationRequest request) {
        UserAccount actor = userContext.currentUser();
        LocalDate today = LocalDate.now();
        if (request.endDate().isBefore(request.startDate())) {
            throw new IllegalArgumentException("The reservation end date cannot be before the start date.");
        }

        Equipment item = equipment.findByIdForUpdate(request.equipmentId())
            .orElseThrow(() -> new ResourceNotFoundException("Equipment item not found."));
        if (item.getStatus() == EquipmentStatus.MAINTENANCE
            || item.getStatus() == EquipmentStatus.DECOMMISSIONED
            || item.getStatus() == EquipmentStatus.CHECKED_OUT) {
            throw new ConflictException("This equipment is not currently available for reservation.");
        }
        if (reservations.hasConflict(item.getId(), request.startDate(), request.endDate(), BLOCKING, null)) {
            throw new ConflictException("This equipment is already reserved during the selected dates.");
        }

        Reservation reservation = new Reservation(item, actor, request.startDate(), request.endDate(),
            request.purpose().trim());
        if (!request.startDate().isAfter(today)) {
            item.setStatus(EquipmentStatus.RESERVED);
        }
        equipment.save(item);
        return DtoMapper.reservation(reservations.save(reservation));
    }

    @Transactional
    public ReservationResponse cancel(Long id) {
        UserAccount actor = userContext.currentUser();
        Reservation reservation = reservations.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Reservation not found."));
        requireOwnerOrAdmin(actor, reservation);
        if (reservation.getStatus() != ReservationStatus.CONFIRMED) {
            throw new ConflictException("Only confirmed reservations can be cancelled.");
        }

        Equipment item = equipment.findByIdForUpdate(reservation.getEquipment().getId())
            .orElseThrow(() -> new ResourceNotFoundException("Equipment item not found."));
        reservation.setStatus(ReservationStatus.CANCELLED);
        if (item.getStatus() == EquipmentStatus.RESERVED
            && !reservations.hasConflict(item.getId(), LocalDate.now(), LocalDate.now(), BLOCKING, reservation.getId())) {
            item.setStatus(EquipmentStatus.AVAILABLE);
        }
        equipment.save(item);
        return DtoMapper.reservation(reservations.save(reservation));
    }

    Reservation find(Long id) {
        return reservations.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Reservation not found."));
    }

    private void requireOwnerOrAdmin(UserAccount actor, Reservation reservation) {
        if (actor.getRole() != Role.ADMIN && !reservation.getUser().getId().equals(actor.getId())) {
            throw new AccessDeniedException("Reservation belongs to another user.");
        }
    }
}

