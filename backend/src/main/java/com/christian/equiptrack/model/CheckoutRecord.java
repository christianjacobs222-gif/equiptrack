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
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "checkout_records")
public class CheckoutRecord extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "equipment_id", nullable = false)
    private Equipment equipment;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private UserAccount user;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reservation_id", unique = true)
    private Reservation reservation;

    @Column(nullable = false)
    private Instant checkedOutAt;

    @Column(nullable = false)
    private Instant dueAt;

    private Instant returnedAt;

    @Column(length = 800)
    private String checkoutCondition;

    @Column(length = 800)
    private String returnCondition;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private CheckoutStatus status = CheckoutStatus.ACTIVE;

    protected CheckoutRecord() {
    }

    public CheckoutRecord(Equipment equipment, UserAccount user, Reservation reservation,
                          Instant checkedOutAt, Instant dueAt, String checkoutCondition) {
        this.equipment = equipment;
        this.user = user;
        this.reservation = reservation;
        this.checkedOutAt = checkedOutAt;
        this.dueAt = dueAt;
        this.checkoutCondition = checkoutCondition;
    }

    public Long getId() { return id; }
    public Equipment getEquipment() { return equipment; }
    public UserAccount getUser() { return user; }
    public Reservation getReservation() { return reservation; }
    public Instant getCheckedOutAt() { return checkedOutAt; }
    public Instant getDueAt() { return dueAt; }
    public Instant getReturnedAt() { return returnedAt; }
    public String getCheckoutCondition() { return checkoutCondition; }
    public String getReturnCondition() { return returnCondition; }
    public CheckoutStatus getStatus() { return status; }
    public void markReturned(Instant returnedAt, String returnCondition) {
        this.returnedAt = returnedAt;
        this.returnCondition = returnCondition;
        this.status = CheckoutStatus.RETURNED;
    }
    public void markOverdue() { this.status = CheckoutStatus.OVERDUE; }
}

