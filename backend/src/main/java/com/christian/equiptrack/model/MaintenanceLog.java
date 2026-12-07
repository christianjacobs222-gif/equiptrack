package com.christian.equiptrack.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "maintenance_logs")
public class MaintenanceLog extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "equipment_id", nullable = false)
    private Equipment equipment;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private MaintenanceType type;

    @Column(nullable = false)
    private LocalDate performedDate;

    private LocalDate nextDueDate;

    @Column(nullable = false, length = 120)
    private String performedBy;

    @Column(nullable = false, length = 1200)
    private String notes;

    @Column(precision = 12, scale = 2)
    private BigDecimal cost;

    protected MaintenanceLog() {
    }

    public MaintenanceLog(Equipment equipment, MaintenanceType type, LocalDate performedDate,
                          LocalDate nextDueDate, String performedBy, String notes, BigDecimal cost) {
        this.equipment = equipment;
        this.type = type;
        this.performedDate = performedDate;
        this.nextDueDate = nextDueDate;
        this.performedBy = performedBy;
        this.notes = notes;
        this.cost = cost;
    }

    public Long getId() { return id; }
    public Equipment getEquipment() { return equipment; }
    public MaintenanceType getType() { return type; }
    public LocalDate getPerformedDate() { return performedDate; }
    public LocalDate getNextDueDate() { return nextDueDate; }
    public String getPerformedBy() { return performedBy; }
    public String getNotes() { return notes; }
    public BigDecimal getCost() { return cost; }
}
