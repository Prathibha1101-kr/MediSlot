SELECT
    Doctor.Doctor_ID,
    Doctor.Name AS Doctor_Name,
    Doctor.Email,
    Doctor.Phone,
    Specialization.Specialization_Name
FROM Doctor
JOIN Specialization
ON Doctor.Specialization_ID = Specialization.Specialization_ID;
SELECT
    Appointment.Appointment_ID,
    Patient.Name AS Patient_Name,
    Doctor.Name AS Doctor_Name,
    Specialization.Specialization_Name,
    Availability_Slot.Available_Date,
    Availability_Slot.Start_Time,
    Appointment.Appointment_Status
FROM Appointment
JOIN Patient
ON Appointment.Patient_ID = Patient.Patient_ID
JOIN Availability_Slot
ON Appointment.Slot_ID = Availability_Slot.Slot_ID
JOIN Doctor
ON Availability_Slot.Doctor_ID = Doctor.Doctor_ID
JOIN Specialization
ON Doctor.Specialization_ID = Specialization.Specialization_ID;
SELECT
    Availability_Slot.Slot_ID,
    Doctor.Name AS Doctor_Name,
    Specialization.Specialization_Name,
    Availability_Slot.Available_Date,
    Availability_Slot.Start_Time,
    Availability_Slot.End_Time
FROM Availability_Slot
JOIN Doctor
ON Availability_Slot.Doctor_ID = Doctor.Doctor_ID
JOIN Specialization
ON Doctor.Specialization_ID = Specialization.Specialization_ID
WHERE Availability_Slot.Status = 'Available';
SELECT
    Appointment.Appointment_ID,
    Patient.Name AS Patient_Name,
    Doctor.Name AS Doctor_Name,
    Availability_Slot.Available_Date,
    Availability_Slot.Start_Time,
    Appointment.Appointment_Status
FROM Appointment
JOIN Patient
ON Appointment.Patient_ID = Patient.Patient_ID
JOIN Availability_Slot
ON Appointment.Slot_ID = Availability_Slot.Slot_ID
JOIN Doctor
ON Availability_Slot.Doctor_ID = Doctor.Doctor_ID
WHERE Patient.Patient_ID = 1;
SELECT
    Doctor.Doctor_ID,
    Doctor.Name AS Doctor_Name,
    COUNT(Appointment.Appointment_ID) AS Total_Appointments
FROM Doctor
LEFT JOIN Availability_Slot
ON Doctor.Doctor_ID = Availability_Slot.Doctor_ID
LEFT JOIN Appointment
ON Availability_Slot.Slot_ID = Appointment.Slot_ID
GROUP BY Doctor.Doctor_ID, Doctor.Name;
SELECT
    Appointment.Appointment_ID,
    Patient.Name AS Patient_Name,
    Doctor.Name AS Doctor_Name,
    Availability_Slot.Available_Date,
    Availability_Slot.Start_Time,
    Appointment.Reason,
    Appointment.Appointment_Status
FROM Appointment
JOIN Patient
ON Appointment.Patient_ID = Patient.Patient_ID
JOIN Availability_Slot
ON Appointment.Slot_ID = Availability_Slot.Slot_ID
JOIN Doctor
ON Availability_Slot.Doctor_ID = Doctor.Doctor_ID
WHERE Appointment.Appointment_Status = 'Cancelled';
SELECT
    Appointment_Status,
    COUNT(*) AS Total
FROM Appointment
GROUP BY Appointment_Status;
SELECT
    Doctor.Doctor_ID,
    Doctor.Name AS Doctor_Name,
    Doctor.Email,
    Doctor.Phone,
    Specialization.Specialization_Name
FROM Doctor
JOIN Specialization
ON Doctor.Specialization_ID = Specialization.Specialization_ID
WHERE Specialization.Specialization_Name = 'Cardiology';
SELECT
    Appointment.Appointment_ID,
    Patient.Name AS Patient_Name,
    Doctor.Name AS Doctor_Name,
    Availability_Slot.Available_Date,
    Availability_Slot.Start_Time,
    Appointment.Appointment_Status
FROM Appointment
JOIN Patient
ON Appointment.Patient_ID = Patient.Patient_ID
JOIN Availability_Slot
ON Appointment.Slot_ID = Availability_Slot.Slot_ID
JOIN Doctor
ON Availability_Slot.Doctor_ID = Doctor.Doctor_ID
WHERE Doctor.Doctor_ID = 1
AND Availability_Slot.Available_Date >= CURDATE()
AND Appointment.Appointment_Status = 'Booked'
ORDER BY Availability_Slot.Available_Date, Availability_Slot.Start_Time;
SELECT
    COUNT(*) AS Total_Patients
FROM Patient;
SELECT
    Doctor.Doctor_ID,
    Doctor.Name AS Doctor_Name
FROM Doctor
WHERE Doctor.Doctor_ID NOT IN (
    SELECT Availability_Slot.Doctor_ID
    FROM Availability_Slot
    JOIN Appointment
    ON Availability_Slot.Slot_ID = Appointment.Slot_ID
    WHERE Appointment.Appointment_Status = 'Booked'
);
SELECT
    Doctor.Doctor_ID,
    Doctor.Name AS Doctor_Name,
    COUNT(Appointment.Appointment_ID) AS Total_Appointments
FROM Doctor
JOIN Availability_Slot
ON Doctor.Doctor_ID = Availability_Slot.Doctor_ID
JOIN Appointment
ON Availability_Slot.Slot_ID = Appointment.Slot_ID
WHERE Appointment.Appointment_Status = 'Booked'
GROUP BY Doctor.Doctor_ID, Doctor.Name
ORDER BY Total_Appointments DESC
LIMIT 1;
SELECT
    Patient.Patient_ID,
    Patient.Name AS Patient_Name,
    COUNT(Appointment.Appointment_ID) AS Total_Appointments
FROM Patient
JOIN Appointment
ON Patient.Patient_ID = Appointment.Patient_ID
WHERE Appointment.Appointment_Status = 'Booked'
GROUP BY Patient.Patient_ID, Patient.Name
HAVING COUNT(Appointment.Appointment_ID) > 1;
SELECT
    Doctor.Doctor_ID,
    Doctor.Name AS Doctor_Name,
    COUNT(Availability_Slot.Slot_ID) AS Total_Available_Slots
FROM Doctor
LEFT JOIN Availability_Slot
ON Doctor.Doctor_ID = Availability_Slot.Doctor_ID
AND Availability_Slot.Status = 'Available'
GROUP BY Doctor.Doctor_ID, Doctor.Name;
SELECT
    Appointment.Appointment_ID,
    Patient.Name AS Patient_Name,
    Doctor.Name AS Doctor_Name,
    Availability_Slot.Available_Date,
    Availability_Slot.Start_Time,
    Appointment.Appointment_Status
FROM Appointment
JOIN Patient
ON Appointment.Patient_ID = Patient.Patient_ID
JOIN Availability_Slot
ON Appointment.Slot_ID = Availability_Slot.Slot_ID
JOIN Doctor
ON Availability_Slot.Doctor_ID = Doctor.Doctor_ID
WHERE Availability_Slot.Available_Date = '2026-12-10';
UPDATE Appointment
SET Appointment_Status = 'Cancelled'
WHERE Appointment_ID = 2;
UPDATE Availability_Slot
SET Status = 'Available'
WHERE Slot_ID = (
    SELECT Slot_ID
    FROM Appointment
    WHERE Appointment_ID = 2
    AND Appointment_Status = 'Cancelled'
);
SELECT
    Doctor_ID,
    Name AS Doctor_Name,
    Email,
    Phone
FROM Doctor
WHERE Specialization_ID IN (
    SELECT Specialization_ID
    FROM Specialization
    WHERE Specialization_Name = 'Cardiology'
);
SELECT
    Patient.Patient_ID,
    Patient.Name AS Patient_Name,
    Patient.Email,
    Patient.Phone
FROM Patient
WHERE Patient.Patient_ID NOT IN (
    SELECT Patient_ID
    FROM Appointment
    WHERE Appointment_Status = 'Booked'
);
SELECT
    Specialization.Specialization_Name,
    COUNT(Appointment.Appointment_ID) AS Total_Appointments
FROM Specialization
JOIN Doctor
ON Specialization.Specialization_ID = Doctor.Specialization_ID
JOIN Availability_Slot
ON Doctor.Doctor_ID = Availability_Slot.Doctor_ID
JOIN Appointment
ON Availability_Slot.Slot_ID = Appointment.Slot_ID
WHERE Appointment.Appointment_Status = 'Booked'
GROUP BY Specialization.Specialization_ID,
         Specialization.Specialization_Name;
CREATE VIEW Doctor_Details AS
SELECT
    Doctor.Doctor_ID,
    Doctor.Name AS Doctor_Name,
    Doctor.Email,
    Doctor.Phone,
    Specialization.Specialization_Name
FROM Doctor
JOIN Specialization
ON Doctor.Specialization_ID = Specialization.Specialization_ID;
CREATE VIEW Patient_Appointment_History AS
SELECT
    Patient.Patient_ID,
    Patient.Name AS Patient_Name,
    Appointment.Appointment_ID,
    Doctor.Name AS Doctor_Name,
    Specialization.Specialization_Name,
    Availability_Slot.Available_Date,
    Availability_Slot.Start_Time,
    Appointment.Appointment_Status
FROM Patient
JOIN Appointment
ON Patient.Patient_ID = Appointment.Patient_ID
JOIN Availability_Slot
ON Appointment.Slot_ID = Availability_Slot.Slot_ID
JOIN Doctor
ON Availability_Slot.Doctor_ID = Doctor.Doctor_ID
JOIN Specialization
ON Doctor.Specialization_ID = Specialization.Specialization_ID;
SELECT * FROM Patient_Appointment_History;
START TRANSACTION;
UPDATE Availability_Slot
SET Status = 'Booked'
WHERE Slot_ID = 2;
SELECT * FROM Availability_Slot
WHERE Slot_ID = 2;
ROLLBACK;
START TRANSACTION;
UPDATE Availability_Slot
SET Status = 'Booked'
WHERE Slot_ID = 2;
COMMIT;
SELECT * FROM Availability_Slot
WHERE Slot_ID = 2;
START TRANSACTION;
SELECT *
FROM Availability_Slot
WHERE Slot_ID = 2
LOCK IN SHARE MODE;
SELECT @@transaction_isolation;
SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED;
SHOW FULL TABLES
WHERE Table_type = 'VIEW';
SELECT * FROM Doctor_Details;

SELECT * FROM Patient_Appointment_History;

