-- MediSlot Project Queries & Views (DBMS Demonstration)

USE medislot;

-- 1. View combining appointment, patient, doctor, specialization, and slot details
CREATE OR REPLACE VIEW v_appointment_details AS
SELECT
    a.Appointment_ID,
    a.Booking_Date,
    a.Appointment_Status,
    a.Reason,
    p.Patient_ID,
    p.Name AS Patient_Name,
    p.Email AS Patient_Email,
    d.Doctor_ID,
    d.Name AS Doctor_Name,
    s.Specialization_Name,
    sl.Slot_ID,
    sl.Available_Date,
    sl.Start_Time,
    sl.End_Time
FROM Appointment a
JOIN Patient p ON a.Patient_ID = p.Patient_ID
JOIN Availability_Slot sl ON a.Slot_ID = sl.Slot_ID
JOIN Doctor d ON sl.Doctor_ID = d.Doctor_ID
JOIN Specialization s ON d.Specialization_ID = s.Specialization_ID;

-- 2. List all doctors with their specialization and managing admin
SELECT
    d.Doctor_ID,
    d.Name AS Doctor_Name,
    s.Specialization_Name,
    d.Email,
    d.Phone,
    adm.Name AS Managed_By_Admin
FROM Doctor d
JOIN Specialization s ON d.Specialization_ID = s.Specialization_ID
JOIN Admin adm ON d.Admin_ID = adm.Admin_ID
ORDER BY s.Specialization_Name, d.Name;

-- 3. Find all available slots for a given doctor and date
SELECT
    sl.Slot_ID,
    d.Name AS Doctor_Name,
    sl.Available_Date,
    sl.Start_Time,
    sl.End_Time,
    sl.Status
FROM Availability_Slot sl
JOIN Doctor d ON sl.Doctor_ID = d.Doctor_ID
WHERE sl.Status = 'Available'
ORDER BY sl.Available_Date, sl.Start_Time;

-- 4. Appointment history for a specific patient (e.g., Patient_ID = 1)
SELECT *
FROM v_appointment_details
WHERE Patient_ID = 1
ORDER BY Available_Date DESC, Start_Time DESC;

-- 5. Count of doctors and active bookings per specialization
SELECT
    s.Specialization_Name,
    COUNT(DISTINCT d.Doctor_ID) AS Total_Doctors,
    COUNT(DISTINCT CASE WHEN a.Appointment_Status = 'Booked' THEN a.Appointment_ID END) AS Active_Bookings
FROM Specialization s
LEFT JOIN Doctor d ON s.Specialization_ID = d.Specialization_ID
LEFT JOIN Availability_Slot sl ON d.Doctor_ID = sl.Doctor_ID
LEFT JOIN Appointment a ON sl.Slot_ID = a.Slot_ID
GROUP BY s.Specialization_ID, s.Specialization_Name
ORDER BY s.Specialization_Name;
