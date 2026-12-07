package com.christian.equiptrack.service;

import com.christian.equiptrack.model.Equipment;

import java.time.LocalDate;

/**
 * Strategy contract for deciding whether equipment can be reserved for a date range.
 * Keeping this rule behind an interface makes the policy replaceable and testable.
 */
public interface AvailabilityPolicy {
    boolean isAvailable(Equipment equipment, LocalDate from, LocalDate to);
}

