-- ========================================================
-- 0. Use or create database
-- ========================================================
IF DB_ID('ums_db') IS NULL
    CREATE DATABASE ums_db;
GO

USE ums_db;
GO

-- ========================================================
-- 1. Core tables
-- ========================================================

-- Utility types
CREATE TABLE utility_type (
    utility_type_id INT IDENTITY(1,1) PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    unit VARCHAR(20) NOT NULL -- e.g., kWh, m3
);
GO

-- Customers
CREATE TABLE customer (
    customer_id INT IDENTITY(1,1) PRIMARY KEY,
    account_number VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    type VARCHAR(20) NOT NULL DEFAULT 'Household',
    address VARCHAR(255),
    phone VARCHAR(20),
    email VARCHAR(100),
    active BIT NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT chk_customer_type CHECK (type IN ('Household','Business','Government'))
);
GO

-- Meters
CREATE TABLE meter (
    meter_id INT IDENTITY(1,1) PRIMARY KEY,
    meter_number VARCHAR(50) NOT NULL UNIQUE,
    customer_id INT NOT NULL,
    utility_type_id INT NOT NULL,
    installation_date DATE,
    status VARCHAR(20) NOT NULL DEFAULT 'Active',
    notes VARCHAR(255),
    CONSTRAINT chk_meter_status CHECK (status IN ('Active','Inactive','Disconnected')),
    CONSTRAINT fk_meter_customer FOREIGN KEY (customer_id) REFERENCES customer(customer_id) ON DELETE CASCADE,
    CONSTRAINT fk_meter_utility FOREIGN KEY (utility_type_id) REFERENCES utility_type(utility_type_id)
);
GO

-- Tariff
CREATE TABLE tariff (
    tariff_id INT IDENTITY(1,1) PRIMARY KEY,
    utility_type_id INT NOT NULL,
    name VARCHAR(100),
    rate_per_unit DECIMAL(10,4) NOT NULL DEFAULT 0.0,
    effective_from DATE,
    effective_to DATE,
    CONSTRAINT uq_tariff UNIQUE(utility_type_id, name, effective_from),
    CONSTRAINT fk_tariff_utility FOREIGN KEY (utility_type_id) REFERENCES utility_type(utility_type_id)
);
GO

-- Tariff slabs
CREATE TABLE tariff_slab (
    slab_id INT IDENTITY(1,1) PRIMARY KEY,
    tariff_id INT NOT NULL,
    slab_min DECIMAL(12,4) NOT NULL,
    slab_max DECIMAL(12,4) NULL,
    rate DECIMAL(10,4) NOT NULL,
    slab_order INT NOT NULL,
    CONSTRAINT fk_slab_tariff FOREIGN KEY (tariff_id) REFERENCES tariff(tariff_id) ON DELETE CASCADE,
    CONSTRAINT uq_slab_order UNIQUE(tariff_id, slab_order)
);
GO

-- Meter readings
CREATE TABLE meter_reading (
    reading_id INT IDENTITY(1,1) PRIMARY KEY,
    meter_id INT NOT NULL,
    reading_date DATE NOT NULL,
    reading_value DECIMAL(12,4) NOT NULL,
    recorded_by VARCHAR(100),
    recorded_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT uq_meter_reading UNIQUE(meter_id, reading_date),
    CONSTRAINT fk_reading_meter FOREIGN KEY (meter_id) REFERENCES meter(meter_id) ON DELETE CASCADE
);
GO

-- Bills
CREATE TABLE bill (
    bill_id INT IDENTITY(1,1) PRIMARY KEY,
    bill_number VARCHAR(50) NOT NULL UNIQUE,
    meter_id INT NOT NULL,
    bill_from DATE NOT NULL,
    bill_to DATE NOT NULL,
    consumption DECIMAL(12,4) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    outstanding DECIMAL(12,2) NOT NULL,
    generated_at DATETIME NOT NULL DEFAULT GETDATE(),
    status VARCHAR(20) NOT NULL DEFAULT 'Unpaid',
    CONSTRAINT chk_bill_status CHECK (status IN ('Unpaid','Partially Paid','Paid','Cancelled')),
    CONSTRAINT fk_bill_meter FOREIGN KEY (meter_id) REFERENCES meter(meter_id) ON DELETE CASCADE
);
GO

-- Payments
CREATE TABLE payment (
    payment_id INT IDENTITY(1,1) PRIMARY KEY,
    bill_id INT NOT NULL,
    payment_date DATE NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    method VARCHAR(20) NOT NULL DEFAULT 'Cash',
    reference VARCHAR(100),
    received_by VARCHAR(100),
    recorded_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT chk_payment_method CHECK (method IN ('Cash','Card','Online','Cheque')),
    CONSTRAINT fk_payment_bill FOREIGN KEY (bill_id) REFERENCES bill(bill_id) ON DELETE CASCADE
);
GO

-- System users
CREATE TABLE system_users (
    user_id INT IDENTITY(1,1) PRIMARY KEY,
    username VARCHAR(80) NOT NULL UNIQUE,
    full_name VARCHAR(150),
    role VARCHAR(20) NOT NULL DEFAULT 'FieldOfficer',
    email VARCHAR(120),
    active BIT NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT chk_user_role CHECK (role IN ('Admin','FieldOfficer','Cashier','Manager'))
);
GO

-- ========================================================
-- 2. Sample data
-- ========================================================

-- Utility types
INSERT INTO utility_type (name, unit) VALUES 
('Electricity','kWh'),
('Water','m3'),
('Gas','m3');

-- Customers
INSERT INTO customer (account_number, name, type, address, phone, email) VALUES
('ACC10001','Jaya Family','Household','12 Green Lane, Colombo','0771234567','jaya@example.com'),
('ACC10002','Kumar & Sons Traders','Business','No.45 Market Rd, Colombo','0772345678','kumar@example.com'),
('ACC10003','Ministry of Health','Government','123 Govt Ave, Colombo','0111234567','health@gov.lk');

-- Meters
INSERT INTO meter (customer_id, utility_type_id, meter_number, installation_date) VALUES
(1, 1, 'MTR1001','2025-01-01'),
(2, 1, 'MTR1002','2025-01-01'),
(3, 2, 'MTR1003','2025-01-01');

-- Meter readings
INSERT INTO meter_reading (meter_id, reading_date, reading_value, recorded_by) VALUES
(1,'2025-10-01',150.0000,'Reader A'),
(1,'2025-11-01',200.0000,'Reader A');

-- ========================================================
-- 3. Indexes
-- ========================================================
CREATE INDEX idx_meter_customer ON meter(customer_id);
CREATE INDEX idx_bill_meter ON bill(meter_id);
CREATE INDEX idx_payment_bill ON payment(bill_id);
CREATE INDEX idx_reading_meter_date ON meter_reading(meter_id, reading_date);
GO

-- ========================================================
-- 4. Functions & Stored Procedures
-- ========================================================

-- Calculate flat bill
CREATE OR ALTER FUNCTION fn_calculate_flat_bill (@rate DECIMAL(10,4), @consumption DECIMAL(12,4))
RETURNS DECIMAL(12,2)
AS
BEGIN
    RETURN ROUND(@rate * @consumption, 2);
END;
GO

-- Generate bill for a meter
CREATE OR ALTER PROCEDURE sp_generate_bill_for_meter
    @meter_id INT,
    @reading_date DATE
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @prev_read DECIMAL(12,4), @curr_read DECIMAL(12,4);
    DECLARE @bill_from DATE, @consumption DECIMAL(12,4), @amount DECIMAL(12,2);

    SELECT @curr_read = reading_value
    FROM meter_reading
    WHERE meter_id = @meter_id AND reading_date = @reading_date;

    SELECT TOP 1 @prev_read = reading_value, @bill_from = reading_date
    FROM meter_reading
    WHERE meter_id = @meter_id AND reading_date < @reading_date
    ORDER BY reading_date DESC;

    IF @curr_read IS NULL OR @prev_read IS NULL RETURN;

    SET @consumption = @curr_read - @prev_read;
    IF @consumption < 0 SET @consumption = 0;

    SET @amount = dbo.fn_calculate_flat_bill(10, @consumption);

    INSERT INTO bill (bill_number, meter_id, bill_from, bill_to, consumption, amount, outstanding, status)
    VALUES (
        'BILL-' + FORMAT(@reading_date,'yyyyMM') + '-' + CAST(@meter_id AS VARCHAR(10)) + '-' 
        + RIGHT('0000' + CAST(ABS(CHECKSUM(NEWID())) % 10000 AS VARCHAR(4)),4),
        @meter_id, @bill_from, @reading_date, @consumption, @amount, @amount, 'Unpaid'
    );
END;
GO
