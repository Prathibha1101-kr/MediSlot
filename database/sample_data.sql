-- MediSlot Sample Data (Fictional records for development & demonstration only)
-- 5 Specializations, 2 Admins, 5 Patients, 5 Doctors, 6 Availability Slots, 5 Appointments

USE medislot;

-- 1. Specializations (5)
INSERT INTO Specialization (Specialization_ID, Specialization_Name, Description) VALUES
(1, 'Cardiology', 'Diagnosis and treatment of heart and cardiovascular conditions.'),
(2, 'Dermatology', 'Care for skin, hair, and nail disorders.'),
(3, 'Orthopedics', 'Treatment of musculoskeletal system, bones, joints, and ligaments.'),
(4, 'Pediatrics', 'Medical care for infants, children, and adolescents.'),
(5, 'General Medicine', 'Primary care, routine checkups, and preventive medicine.'),
(6, 'Neurology', 'Diagnosis and treatment of brain, spinal cord, and nerve disorders.'),
(7, 'Ophthalmology', 'Comprehensive eye care, vision testing, and ocular conditions.'),
(8, 'ENT (Otolaryngology)', 'Care for ear, nose, throat, and sinus disorders.'),
(9, 'Psychiatry', 'Mental health evaluation, counseling, and therapy.'),
(10, 'Gynecology', 'Women\'s reproductive health and preventive care.'),
(11, 'Endocrinology', 'Management of diabetes, thyroid, and hormonal disorders.'),
(12, 'Gastroenterology', 'Digestive system, liver, and gastrointestinal care.'),
(13, 'Pulmonology', 'Respiratory, lung, and breathing disorder treatment.'),
(14, 'Urology', 'Urinary tract and kidney stone care.'),
(15, 'Oncology', 'Cancer screening, diagnosis, and treatment planning.');

-- 2. Admins (2)
-- Demo password for sample admins: Admin@123
INSERT INTO Admin (Admin_ID, Name, Email, Password_Hash) VALUES
(1, 'Kavita Deshmukh', 'kavita.admin@medislot.local', 'scrypt:32768:8:1$ejIhwbTcZ7XsTAmz$77a20fc69dd7afb2445aed4bfc37e14bfe9e2390cd373b6f2109fa5621a5d53267a44680c337174592c11b2a4f0efb48bd695ab4e5f4e90427e51f1199369d9b'),
(2, 'Suresh Menon', 'suresh.admin@medislot.local', 'scrypt:32768:8:1$ejIhwbTcZ7XsTAmz$77a20fc69dd7afb2445aed4bfc37e14bfe9e2390cd373b6f2109fa5621a5d53267a44680c337174592c11b2a4f0efb48bd695ab4e5f4e90427e51f1199369d9b');

-- 3. Patients (5)
-- Demo password for sample patients: Patient@123
INSERT INTO Patient (Patient_ID, Name, Email, Phone, Password_Hash) VALUES
(1, 'Aarav Sharma', 'aarav.sharma@example.com', '9876543210', 'scrypt:32768:8:1$4byRvci0ky96qbWg$4d031768fba02fa0343be382038335a10e31ae89d543fe293306eaeba26657a1d652820cafd9a80e6a7d2adeecfadb039ea5bd0af2d782e8367a07e2b95c6400'),
(2, 'Diya Patel', 'diya.patel@example.com', '9876543211', 'scrypt:32768:8:1$4byRvci0ky96qbWg$4d031768fba02fa0343be382038335a10e31ae89d543fe293306eaeba26657a1d652820cafd9a80e6a7d2adeecfadb039ea5bd0af2d782e8367a07e2b95c6400'),
(3, 'Kabir Verma', 'kabir.verma@example.com', '9876543212', 'scrypt:32768:8:1$4byRvci0ky96qbWg$4d031768fba02fa0343be382038335a10e31ae89d543fe293306eaeba26657a1d652820cafd9a80e6a7d2adeecfadb039ea5bd0af2d782e8367a07e2b95c6400'),
(4, 'Neha Gupta', 'neha.gupta@example.com', '9876543213', 'scrypt:32768:8:1$4byRvci0ky96qbWg$4d031768fba02fa0343be382038335a10e31ae89d543fe293306eaeba26657a1d652820cafd9a80e6a7d2adeecfadb039ea5bd0af2d782e8367a07e2b95c6400'),
(5, 'Rohan Joshi', 'rohan.joshi@example.com', '9876543214', 'scrypt:32768:8:1$4byRvci0ky96qbWg$4d031768fba02fa0343be382038335a10e31ae89d543fe293306eaeba26657a1d652820cafd9a80e6a7d2adeecfadb039ea5bd0af2d782e8367a07e2b95c6400');

-- 4. Doctors (5)
INSERT INTO Doctor (Doctor_ID, Name, Email, Phone, Specialization_ID, Admin_ID) VALUES
(1, 'Dr. Ananya Rao', 'ananya.rao@medislot.local', '9811011223', 1, 1),
(2, 'Dr. Vikram Mehta', 'vikram.mehta@medislot.local', '9811022334', 2, 1),
(3, 'Dr. Sneha Kulkarni', 'sneha.kulkarni@medislot.local', '9811033445', 3, 2),
(4, 'Dr. Rohan Nair', 'rohan.nair@medislot.local', '9811044556', 4, 2),
(5, 'Dr. Meera Iyer', 'meera.iyer@medislot.local', '9811055667', 5, 1),
(6, 'Dr. Siddharth Verma', 'siddharth.verma@medislot.local', '9811066778', 6, 1),
(7, 'Dr. Priya Menon', 'priya.menon@medislot.local', '9811077889', 7, 2),
(8, 'Dr. Arjun Kapoor', 'arjun.kapoor@medislot.local', '9811088990', 8, 1),
(9, 'Dr. Kavya Krishnan', 'kavya.krishnan@medislot.local', '9811099001', 9, 2),
(10, 'Dr. Nisha Desai', 'nisha.desai@medislot.local', '9811010112', 10, 1),
(11, 'Dr. Rajesh Bansal', 'rajesh.bansal@medislot.local', '9811021223', 11, 2),
(12, 'Dr. Pooja Hegde', 'pooja.hegde@medislot.local', '9811032334', 12, 1),
(13, 'Dr. Amitabh Sengupta', 'amitabh.sengupta@medislot.local', '9811043445', 13, 2),
(14, 'Dr. Vivek Malhotra', 'vivek.malhotra@medislot.local', '9811054556', 14, 1),
(15, 'Dr. Sunita Chatterjee', 'sunita.chatterjee@medislot.local', '9811065667', 15, 2);

-- 5. Availability_Slot (6)
INSERT INTO Availability_Slot (Slot_ID, Available_Date, Start_Time, End_Time, Status, Doctor_ID, Admin_ID) VALUES
(1, '2026-12-16', '09:00:00', '09:30:00', 'Booked', 1, 1),
(2, '2026-12-16', '10:00:00', '10:30:00', 'Available', 1, 1),
(3, '2026-12-16', '10:30:00', '11:00:00', 'Booked', 2, 1),
(4, '2026-12-16', '14:00:00', '14:30:00', 'Available', 3, 2),
(5, '2026-12-17', '11:00:00', '11:30:00', 'Booked', 4, 2),
(6, '2026-12-17', '16:00:00', '16:30:00', 'Available', 5, 1),
(7, '2026-12-18', '09:00:00', '09:30:00', 'Available', 6, 1),
(8, '2026-12-18', '09:30:00', '10:00:00', 'Available', 7, 2),
(9, '2026-12-18', '10:00:00', '10:30:00', 'Available', 8, 1),
(10, '2026-12-18', '10:30:00', '11:00:00', 'Available', 9, 2),
(11, '2026-12-18', '11:00:00', '11:30:00', 'Available', 10, 1),
(12, '2026-12-18', '11:30:00', '12:00:00', 'Available', 11, 2),
(13, '2026-12-18', '14:00:00', '14:30:00', 'Available', 12, 1),
(14, '2026-12-18', '14:30:00', '15:00:00', 'Available', 13, 2),
(15, '2026-12-18', '15:00:00', '15:30:00', 'Available', 14, 1),
(16, '2026-12-18', '15:30:00', '16:00:00', 'Available', 15, 2);

-- 6. Appointments (5)
-- Demonstrates both active ('Booked') and historical ('Cancelled') appointments,
-- including a slot (Slot_ID = 1) that had a cancelled appointment and now has an active one.
INSERT INTO Appointment (Appointment_ID, Booking_Date, Appointment_Status, Reason, Patient_ID, Slot_ID) VALUES
(1, '2026-12-14 10:15:00', 'Cancelled', 'Initial blood pressure check', 2, 1),
(2, '2026-12-14 11:30:00', 'Booked', 'Annual heart consultation', 1, 1),
(3, '2026-12-14 14:00:00', 'Booked', 'Skin allergy follow-up', 3, 3),
(4, '2026-12-15 09:20:00', 'Cancelled', 'Knee pain evaluation', 4, 4),
(5, '2026-12-15 10:45:00', 'Booked', 'Pediatric vaccination review', 5, 5);
