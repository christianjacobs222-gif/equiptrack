package com.christian.equiptrack.repository;

import com.christian.equiptrack.model.Reservation;
import com.christian.equiptrack.model.ReservationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findAllByOrderByCreatedAtDesc();

    List<Reservation> findByUserIdOrderByCreatedAtDesc(Long userId);

    boolean existsByEquipmentId(Long equipmentId);

    @Query("""
        select count(r) > 0 from Reservation r
        where r.equipment.id = :equipmentId
          and r.status in :statuses
          and r.startDate <= :endDate
          and r.endDate >= :startDate
          and (:excludeId is null or r.id <> :excludeId)
        """)
    boolean hasConflict(@Param("equipmentId") Long equipmentId,
                        @Param("startDate") LocalDate startDate,
                        @Param("endDate") LocalDate endDate,
                        @Param("statuses") Collection<ReservationStatus> statuses,
                        @Param("excludeId") Long excludeId);
}

