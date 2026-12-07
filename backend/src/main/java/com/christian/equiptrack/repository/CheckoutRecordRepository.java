package com.christian.equiptrack.repository;

import com.christian.equiptrack.model.CheckoutRecord;
import com.christian.equiptrack.model.CheckoutStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface CheckoutRecordRepository extends JpaRepository<CheckoutRecord, Long> {
    List<CheckoutRecord> findAllByOrderByCheckedOutAtDesc();
    List<CheckoutRecord> findByUserIdOrderByCheckedOutAtDesc(Long userId);
    Optional<CheckoutRecord> findFirstByEquipmentIdAndStatusIn(Long equipmentId, Collection<CheckoutStatus> statuses);
    boolean existsByEquipmentId(Long equipmentId);
}

