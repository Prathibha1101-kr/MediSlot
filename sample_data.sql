INSERT INTO Specialization
(Specialization_ID, Specialization_Name, Description)
VALUES
(1, 'Cardiology', 'Heart-related treatments'),
(2, 'Dermatology', 'Skin-related treatments'),
(3, 'Neurology', 'Nervous system treatments'),
(4, 'Orthopedics', 'Bone and joint treatments'),
(5, 'Pediatrics', 'Child healthcare');
INSERT INTO Admin
(Admin_ID, Name, Email, Password)
VALUES
(1, 'Admin One', 'admin1@medislot.com', 'admin123'),
(2, 'Admin Two', 'admin2@medislot.com', 'admin456');
INSERT INTO Patient
(Patient_ID, Name, Email, Phone, Password)
VALUES
(1, 'Rahul Sharma', 'rahul@gmail.com', '9876543210', 'rahul123'),
(2, 'Priya Rao', 'priya@gmail.com', '9876543211', 'priya123'),
(3, 'Arjun Kumar', 'arjun@gmail.com', '9876543212', 'arjun123'),
(4, 'Sneha Patil', 'sneha@gmail.com', '9876543213', 'sneha123'),
(5, 'Kiran Shetty', 'kiran@gmail.com', '9876543214', 'kiran123');
INSERT INTO Doctor
(Doctor_ID, Name, Email, Phone, Specialization_ID, Admin_ID)
VALUES
(1, 'Dr. Amit Kumar', 'amit@medislot.com', '9000000001', 1, 1),
(2, 'Dr. Neha Rao', 'neha@medislot.com', '9000000002', 2, 1),
(3, 'Dr. Vikram Singh', 'vikram@medislot.com', '9000000003', 3, 1),
(4, 'Dr. Anjali Sharma', 'anjali@medislot.com', '9000000004', 4, 2),
(5, 'Dr. Meera Nair', 'meera@medislot.com', '9000000005', 5, 2);
INSERT INTO Availability_Slot
(Slot_ID, Available_Date, Start_Time, End_Time, Status, Doctor_ID, Admin_ID)
VALUES
(1, '2026-12-10', '09:00:00', '09:30:00', 'Available', 1, 1),
(2, '2026-12-10', '10:00:00', '10:30:00', 'Available', 1, 1),
(3, '2026-12-10', '11:00:00', '11:30:00', 'Available', 2, 1),
(4, '2026-12-11', '09:00:00', '09:30:00', 'Available', 3, 1),
(5, '2026-12-11', '10:00:00', '10:30:00', 'Available', 4, 2),
(6, '2026-12-11', '11:00:00', '11:30:00', 'Available', 5, 2);
INSERT INTO Appointment
(Appointment_ID, Booking_Date, Appointment_Status, Reason, Patient_ID, Slot_ID)
VALUES
(1, NOW(), 'Booked', 'Regular heart checkup', 1, 1),
(2, NOW(), 'Booked', 'Skin allergy consultation', 2, 3),
(3, NOW(), 'Booked', 'Headache consultation', 3, 4),
(4, NOW(), 'Cancelled', 'Knee pain consultation', 4, 5),
(5, NOW(), 'Booked', 'Child health checkup', 5, 6);
