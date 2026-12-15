-- MediSlot MariaDB Schema
-- Matches the MediSlot ER Diagram & Project Development Guide

CREATE DATABASE IF NOT EXISTS medislot
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE medislot;

CREATE TABLE IF NOT EXISTS Specialization (
    Specialization_ID INT PRIMARY KEY,
    Specialization_Name VARCHAR(100) NOT NULL UNIQUE,
    Description TEXT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Admin (
    Admin_ID INT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Email VARCHAR(150) NOT NULL UNIQUE,
    Password_Hash VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Patient (
    Patient_ID INT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Email VARCHAR(150) NOT NULL UNIQUE,
    Phone VARCHAR(20) NOT NULL,
    Password_Hash VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Doctor (
    Doctor_ID INT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Email VARCHAR(150) NOT NULL UNIQUE,
    Phone VARCHAR(20) NOT NULL,
    Specialization_ID INT NOT NULL,
    Admin_ID INT NOT NULL,
    CONSTRAINT fk_doctor_specialization
        FOREIGN KEY (Specialization_ID) REFERENCES Specialization(Specialization_ID)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_doctor_admin
        FOREIGN KEY (Admin_ID) REFERENCES Admin(Admin_ID)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Availability_Slot (
    Slot_ID INT PRIMARY KEY,
    Available_Date DATE NOT NULL,
    Start_Time TIME NOT NULL,
    End_Time TIME NOT NULL,
    Status ENUM('Available', 'Booked') NOT NULL DEFAULT 'Available',
    Doctor_ID INT NOT NULL,
    Admin_ID INT NOT NULL,
    CONSTRAINT fk_slot_doctor
        FOREIGN KEY (Doctor_ID) REFERENCES Doctor(Doctor_ID)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_slot_admin
        FOREIGN KEY (Admin_ID) REFERENCES Admin(Admin_ID)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT uq_doctor_date_start UNIQUE (Doctor_ID, Available_Date, Start_Time),
    CONSTRAINT chk_slot_end_after_start CHECK (End_Time > Start_Time)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Appointment (
    Appointment_ID INT PRIMARY KEY,
    Booking_Date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Appointment_Status ENUM('Booked', 'Cancelled') NOT NULL DEFAULT 'Booked',
    Reason VARCHAR(255) NOT NULL,
    Patient_ID INT NOT NULL,
    Slot_ID INT NOT NULL,
    CONSTRAINT fk_appointment_patient
        FOREIGN KEY (Patient_ID) REFERENCES Patient(Patient_ID)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_appointment_slot
        FOREIGN KEY (Slot_ID) REFERENCES Availability_Slot(Slot_ID)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Enforces ER booking rule: multiple historical (Cancelled) appointments allowed per slot,
-- but at most one active (Booked) appointment per slot at any time.
DELIMITER //

CREATE TRIGGER trg_appointment_one_active_ins
BEFORE INSERT ON Appointment
FOR EACH ROW
BEGIN
    IF NEW.Appointment_Status = 'Booked' AND EXISTS (
        SELECT 1 FROM Appointment
        WHERE Slot_ID = NEW.Slot_ID AND Appointment_Status = 'Booked'
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Slot already has an active Booked appointment';
    END IF;
END//

CREATE TRIGGER trg_appointment_one_active_upd
BEFORE UPDATE ON Appointment
FOR EACH ROW
BEGIN
    IF NEW.Appointment_Status = 'Booked' AND EXISTS (
        SELECT 1 FROM Appointment
        WHERE Slot_ID = NEW.Slot_ID
          AND Appointment_Status = 'Booked'
          AND Appointment_ID <> NEW.Appointment_ID
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Slot already has an active Booked appointment';
    END IF;
END//

DELIMITER ;
