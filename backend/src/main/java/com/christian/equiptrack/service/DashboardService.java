package com.christian.equiptrack.service;

import com.christian.equiptrack.dto.ApiDtos.CheckoutResponse;
import com.christian.equiptrack.dto.ApiDtos.DashboardResponse;
import com.christian.equiptrack.dto.ApiDtos.EquipmentResponse;
import com.christian.equiptrack.dto.ApiDtos.ReservationResponse;
import com.christian.equiptrack.model.CheckoutStatus;
import com.christian.equiptrack.model.Equipment;
import com.christian.equiptrack.model.EquipmentStatus;
import com.christian.equiptrack.model.ReservationStatus;
import com.christian.equiptrack.model.Role;
import com.christian.equiptrack.repository.EquipmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    private final EquipmentRepository equipment;
    private final CheckoutService checkoutService;
    private final ReservationService reservationService;
    private final UserContext userContext;

    public DashboardService(EquipmentRepository equipment, CheckoutService checkoutService,
                            ReservationService reservationService, UserContext userContext) {
        this.equipment = equipment;
        this.checkoutService = checkoutService;
        this.reservationService = reservationService;
        this.userContext = userContext;
    }

    @Transactional
    public DashboardResponse summary() {
        List<Equipment> allEquipment = equipment.findAll();
        Map<EquipmentStatus, Long> byStatus = new EnumMap<>(EquipmentStatus.class);
        for (EquipmentStatus status : EquipmentStatus.values()) {
            byStatus.put(status, allEquipment.stream().filter(item -> item.getStatus() == status).count());
        }

        List<CheckoutResponse> checkouts = checkoutService.list();
        List<ReservationResponse> reservations = reservationService.list();
        List<EquipmentResponse> alerts = userContext.currentUser().getRole() == Role.ADMIN
            ? equipment.findMaintenanceDueThrough(LocalDate.now().plusDays(30)).stream()
                .map(DtoMapper::equipment).toList()
            : List.of();

        return new DashboardResponse(
            allEquipment.size(),
            byStatus,
            checkouts.stream().filter(record -> record.status() == CheckoutStatus.ACTIVE).count(),
            checkouts.stream().filter(record -> record.status() == CheckoutStatus.OVERDUE).count(),
            reservations.stream().filter(record -> record.status() == ReservationStatus.CONFIRMED
                && !record.endDate().isBefore(LocalDate.now())).count(),
            alerts,
            checkouts.stream().limit(5).toList()
        );
    }
}
