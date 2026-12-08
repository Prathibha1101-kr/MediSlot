CREATE DATABASE mediSlot;
USE mediSlot;
CREATE TABLE Specialization (
    Specialization_ID INT PRIMARY KEY,
    Specialization_Name VARCHAR(100) NOT NULL,
    Description VARCHAR(255)
);
CREATE TABLE Admin (
    Admin_ID INT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Email VARCHAR(100) UNIQUE NOT NULL,
    Password_Hash VARCHAR(255) NOT NULL
);
CREATE TABLE Patient (
    Patient_ID INT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Email VARCHAR(100) UNIQUE NOT NULL,
    Phone VARCHAR(15),
    Password_Hash VARCHAR(255) NOT NULL
);
CREATE TABLE Doctor (
    Doctor_ID INT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Email VARCHAR(100) UNIQUE NOT NULL,
    Phone VARCHAR(15),
    Specialization_ID INT NOT NULL,
    Admin_ID INT NOT NULL,

    FOREIGN KEY (Specialization_ID)
        REFERENCES Specialization(Specialization_ID),

    FOREIGN KEY (Admin_ID)
        REFERENCES Admin(Admin_ID)
);
CREATE TABLE Availability_Slot (
    Slot_ID INT PRIMARY KEY,
    Available_Date DATE NOT NULL,
    Start_Time TIME NOT NULL,
    End_Time TIME NOT NULL,
    Status VARCHAR(20) DEFAULT 'Available',
    Doctor_ID INT NOT NULL,
    Admin_ID INT NOT NULL,

    FOREIGN KEY (Doctor_ID)
        REFERENCES Doctor(Doctor_ID),

    FOREIGN KEY (Admin_ID)
        REFERENCES Admin(Admin_ID),

    UNIQUE (Doctor_ID, Available_Date, Start_Time),

    CHECK (End_Time > Start_Time)
);
CREATE TABLE Appointment (
    Appointment_ID INT PRIMARY KEY,
    Booking_Date DATETIME DEFAULT CURRENT_TIMESTAMP,
    Appointment_Status VARCHAR(20) DEFAULT 'Booked',
    Reason VARCHAR(255),
    Patient_ID INT NOT NULL,
    Slot_ID INT NOT NULL,

    FOREIGN KEY (Patient_ID)
        REFERENCES Patient(Patient_ID),

    FOREIGN KEY (Slot_ID)
        REFERENCES Availability_Slot(Slot_ID)
);

