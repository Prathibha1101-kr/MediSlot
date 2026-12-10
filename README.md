# MediSlot 🏥
### Digital Appointment Scheduling System for Multi-Specialty Clinics

## 📌 About the Project

MediSlot is a web-based Digital Appointment Scheduling System designed for multi-specialty clinics. It aims to simplify the traditional appointment booking process by providing a centralized platform where patients can find doctors, check their availability, and book appointments conveniently.

The system also allows doctors to manage their availability and administrators to manage doctors, patients, and appointments efficiently.

## 🎯 Objectives

- Simplify the appointment booking process.
- Allow patients to search for doctors based on specialization.
- Display available appointment dates and time slots.
- Enable patients to book, cancel, and reschedule appointments.
- Help doctors manage their availability and appointments.
- Provide administrators with centralized management facilities.
- Prevent duplicate bookings and maintain database consistency.

## ✨ Key Features

### Patient Module
- Patient registration and login.
- Search doctors by specialization.
- View doctor profiles and available slots.
- Book appointments.
- Cancel or reschedule appointments.
- View appointment history.

### Doctor Module
- View scheduled appointments.
- Manage availability.
- Access patient appointment details.

### Admin Module
- Manage doctor information.
- Manage specializations.
- Manage doctor availability.
- View and manage patient appointments.

## 🛠️ Technologies Used

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python Flask |
| Database | MySQL |
| Database Management | MySQL Workbench |
| Code Editor | Visual Studio Code |
| Version Control | Git and GitHub |

## 🗄️ Database Design

The project will initially include the following six tables:

1. **Patients** – Stores patient information.
2. **Doctors** – Stores doctor information.
3. **Specializations** – Stores medical specialization details.
4. **Availability_Slots** – Stores available appointment dates and time slots.
5. **Appointments** – Stores appointment booking details.
6. **Admins** – Stores administrator details.

Primary keys and foreign keys will be used to establish relationships between the tables.

## 📚 DBMS Concepts Implemented

This project demonstrates the following Database Management System concepts:

1. **CRUD Operations** – Create, Read, Update, and Delete records.
2. **Advanced SQL Queries** – Joins, subqueries, nested queries, and views.
3. **Normalization** – UNF, 1NF, 2NF, and 3NF.
4. **Transaction Management** – ACID properties using COMMIT and ROLLBACK.
5. **Concurrency Control** – Database locking to prevent multiple patients from booking the same appointment slot.

## 📁 Project Structure

```text
MediSlot/
│
├── frontend/
│
├── backend/
│
├── database/
│
├── docs/
│
├── README.md
└── .gitignore
```

## 🚀 Expected Outcome

MediSlot aims to provide a simple, reliable, and efficient appointment scheduling platform for multi-specialty clinics. It reduces manual appointment management and helps maintain accurate scheduling records through proper database management.

## 🎓 Project Information

**Project Name:** MediSlot

**Domain:** Healthcare

**Project Type:** Database Management System (DBMS) Mini Project

**Application Area:** Multi-Specialty Clinics

---

*Making clinic appointments simpler, smarter, and more convenient with MediSlot.*

## Frontend Demo

The current responsive frontend is in `frontend/`. It includes doctor search,
specialty filters, appointment booking by available slot, and a schema-oriented
admin dashboard.

```text
frontend/
|-- index.html
|-- assets/css/
|   |-- style.css
|   |-- components.css
|   `-- theme.css
`-- src/
    |-- app.js
    |-- data/demo-data.js
    |-- services/
    |   |-- clinic-service.js
    |   `-- storage-service.js
    `-- ui/render.js
```

Open `frontend/index.html` through VS Code Live Server or another local HTTP
server. This frontend demo stores sample records in browser localStorage; it is
not yet connected to the Flask API or MySQL database. Password hashes and
authentication must be handled by the backend and are not stored in the
frontend.
