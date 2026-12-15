-- MediSlot Sample Data (Fictional records for development & demonstration only)
-- 5 Specializations, 2 Admins, 5 Patients, 5 Doctors, 6 Availability Slots, 5 Appointments

USE medislot;

-- 1. Specializations (5)
INSERT INTO Specialization (Specialization_ID, Specialization_Name, Description) VALUES
(1, 'Cardiology', 'Diagnosis and treatment of heart and cardiovascular conditions.'),
(2, 'Dermatology', 'Care for skin, hair, and nail disorders.'),
(3, 'Orthopedics', 'Treatment of musculoskeletal system, bones, joints, and ligaments.'),
(4, 'Pediatrics', 'Medical care for infants, children, and adolescents.'),
(5, 'General Medicine', 'Primary care, routine checkups, and preventive medicine.');

-- 2. Admins (2)
-- Demo password for sample admins: Admin@123
INSERT INTO Admin (Admin_ID, Name, Email, Password_Hash) VALUES
(1, 'Kavita Deshmukh', 'kavita.admin@medislot.local', 'pbkdf2:sha256:600000$medislotadmin1$c5b6e2f7f2b8a3f9f6d4c1b8a7e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8e7'),
(2, 'Suresh Menon', 'suresh.admin@medislot.local', 'pbkdf2:sha256:600000$medislotadmin2$d6c7f3a8a3c9b4a0a7e5d2c9b8f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8');

-- 3. Patients (5)
-- Demo password for sample patients: Patient@123
INSERT INTO Patient (Patient_ID, Name, Email, Phone, Password_Hash) VALUES
(1, 'Aarav Sharma', 'aarav.sharma@example.com', '9876543210', 'pbkdf2:sha256:600000$medislotpat1$a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0'),
(2, 'Diya Patel', 'diya.patel@example.com', '9876543211', 'pbkdf2:sha256:600000$medislotpat2$b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef01'),
(3, 'Kabir Verma', 'kabir.verma@example.com', '9876543212', 'pbkdf2:sha256:600000$medislotpat3$c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef012'),
(4, 'Neha Gupta', 'neha.gupta@example.com', '9876543213', 'pbkdf2:sha256:600000$medislotpat4$d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0123'),
(5, 'Rohan Joshi', 'rohan.joshi@example.com', '9876543214', 'pbkdf2:sha256:600000$medislotpat5$e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef01234');

-- 4. Doctors (5)
INSERT INTO Doctor (Doctor_ID, Name, Email, Phone, Specialization_ID, Admin_ID) VALUES
(1, 'Dr. Ananya Rao', 'ananya.rao@medislot.local', '9811011223', 1, 1),
(2, 'Dr. Vikram Mehta', 'vikram.mehta@medislot.local', '9811022334', 2, 1),
(3, 'Dr. Sneha Kulkarni', 'sneha.kulkarni@medislot.local', '9811033445', 3, 2),
(4, 'Dr. Rohan Nair', 'rohan.nair@medislot.local', '9811044556', 4, 2),
(5, 'Dr. Meera Iyer', 'meera.iyer@medislot.local', '9811055667', 5, 1);

-- 5. Availability_Slot (6)
INSERT INTO Availability_Slot (Slot_ID, Available_Date, Start_Time, End_Time, Status, Doctor_ID, Admin_ID) VALUES
(1, '2026-12-16', '09:00:00', '09:30:00', 'Booked', 1, 1),
(2, '2026-12-16', '10:00:00', '10:30:00', 'Available', 1, 1),
(3, '2026-12-16', '10:30:00', '11:00:00', 'Booked', 2, 1),
(4, '2026-12-16', '14:00:00', '14:30:00', 'Available', 3, 2),
(5, '2026-12-17', '11:00:00', '11:30:00', 'Booked', 4, 2),
(6, '2026-12-17', '16:00:00', '16:30:00', 'Available', 5, 1);

-- 6. Appointments (5)
-- Demonstrates both active ('Booked') and historical ('Cancelled') appointments,
-- including a slot (Slot_ID = 1) that had a cancelled appointment and now has an active one.
INSERT INTO Appointment (Appointment_ID, Booking_Date, Appointment_Status, Reason, Patient_ID, Slot_ID) VALUES
(1, '2026-12-14 10:15:00', 'Cancelled', 'Initial blood pressure check', 2, 1),
(2, '2026-12-14 11:30:00', 'Booked', 'Annual heart consultation', 1, 1),
(3, '2026-12-14 14:00:00', 'Booked', 'Skin allergy follow-up', 3, 3),
(4, '2026-12-15 09:20:00', 'Cancelled', 'Knee pain evaluation', 4, 4),
(5, '2026-12-15 10:45:00', 'Booked', 'Pediatric vaccination review', 5, 5);
