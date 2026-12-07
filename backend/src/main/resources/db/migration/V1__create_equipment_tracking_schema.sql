CREATE TABLE user_accounts (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(150) NOT NULL UNIQUE,
    full_name VARCHAR(120) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE equipment (
    id BIGSERIAL PRIMARY KEY,
    asset_tag VARCHAR(60) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    category VARCHAR(80) NOT NULL,
    serial_number VARCHAR(120),
    location VARCHAR(100) NOT NULL,
    description VARCHAR(1000),
    condition_notes VARCHAR(1000),
    status VARCHAR(30) NOT NULL,
    purchase_date DATE,
    purchase_value NUMERIC(12, 2),
    last_maintenance_date DATE,
    next_maintenance_date DATE,
    version BIGINT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE reservations (
    id BIGSERIAL PRIMARY KEY,
    equipment_id BIGINT NOT NULL REFERENCES equipment(id),
    user_id BIGINT NOT NULL REFERENCES user_accounts(id),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    purpose VARCHAR(500),
    status VARCHAR(30) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT reservation_dates_valid CHECK (end_date >= start_date)
);

CREATE TABLE checkout_records (
    id BIGSERIAL PRIMARY KEY,
    equipment_id BIGINT NOT NULL REFERENCES equipment(id),
    user_id BIGINT NOT NULL REFERENCES user_accounts(id),
    reservation_id BIGINT UNIQUE REFERENCES reservations(id),
    checked_out_at TIMESTAMP WITH TIME ZONE NOT NULL,
    due_at TIMESTAMP WITH TIME ZONE NOT NULL,
    returned_at TIMESTAMP WITH TIME ZONE,
    checkout_condition VARCHAR(800),
    return_condition VARCHAR(800),
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE maintenance_logs (
    id BIGSERIAL PRIMARY KEY,
    equipment_id BIGINT NOT NULL REFERENCES equipment(id),
    type VARCHAR(30) NOT NULL,
    performed_date DATE NOT NULL,
    next_due_date DATE,
    performed_by VARCHAR(120) NOT NULL,
    notes VARCHAR(1200) NOT NULL,
    cost NUMERIC(12, 2),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX idx_equipment_status ON equipment(status);
CREATE INDEX idx_equipment_maintenance_due ON equipment(next_maintenance_date);
CREATE INDEX idx_reservation_equipment_dates ON reservations(equipment_id, start_date, end_date);
CREATE INDEX idx_reservation_user ON reservations(user_id);
CREATE INDEX idx_checkout_equipment_status ON checkout_records(equipment_id, status);
CREATE INDEX idx_checkout_user ON checkout_records(user_id);
CREATE INDEX idx_maintenance_equipment ON maintenance_logs(equipment_id);

