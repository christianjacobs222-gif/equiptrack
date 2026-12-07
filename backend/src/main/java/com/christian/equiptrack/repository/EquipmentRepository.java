package com.christian.equiptrack.repository;

import com.christian.equiptrack.model.Equipment;
import com.christian.equiptrack.model.EquipmentStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface EquipmentRepository extends JpaRepository<Equipment, Long> {

    boolean existsByAssetTagIgnoreCase(String assetTag);

    boolean existsByAssetTagIgnoreCaseAndIdNot(String assetTag, Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from Equipment e where e.id = :id")
    Optional<Equipment> findByIdForUpdate(@Param("id") Long id);

    @Query("""
        select e from Equipment e
        where (:query is null or lower(e.name) like lower(concat('%', cast(:query as String), '%'))
            or lower(e.assetTag) like lower(concat('%', cast(:query as String), '%'))
            or lower(e.category) like lower(concat('%', cast(:query as String), '%'))
            or lower(e.location) like lower(concat('%', cast(:query as String), '%')))
          and (:status is null or e.status = :status)
        order by e.name asc
        """)
    List<Equipment> search(@Param("query") String query, @Param("status") EquipmentStatus status);

    @Query("""
        select e from Equipment e
        where e.status <> com.christian.equiptrack.model.EquipmentStatus.DECOMMISSIONED
          and e.nextMaintenanceDate is not null
          and e.nextMaintenanceDate <= :throughDate
        order by e.nextMaintenanceDate asc
        """)
    List<Equipment> findMaintenanceDueThrough(@Param("throughDate") LocalDate throughDate);
}

