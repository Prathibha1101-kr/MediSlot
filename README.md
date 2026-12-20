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
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python Flask, PyMySQL, PyJWT |
| Database | MariaDB / MySQL |
| Testing | pytest |

## 📁 Project Structure

```text
medslot/
├── backend/          # Flask REST API, PyMySQL database layer, and pytest suite
├── database/         # MariaDB schema, sample data, and reference SQL queries
├── frontend/         # React + Vite + Tailwind CSS client
├── README.md
└── .gitignore
```

---

## 🚀 How to Run the Project

### Prerequisites

- **Python** 3.10+
- **Node.js** 18+ and **npm**
- **MariaDB** (or MySQL) running locally

### 1. Database Setup

Create the `medislot` database and tables by running `database/schema.sql`, then optionally load sample data from `database/sample_data.sql`:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/sample_data.sql
```

> **Demo accounts** (when `database/sample_data.sql` is loaded):
> - **Admin:** `kavita.admin@medislot.local` / `Admin@123`
> - **Patient:** `aarav.sharma@example.com` / `Patient@123`

### 2. Backend Setup & Run

Open a terminal in the `backend/` directory:

```bash
cd backend
```

Create and activate a virtual environment:

- **Windows (PowerShell):**
  ```powershell
  python -m venv venv
  .\venv\Scripts\Activate.ps1
  ```
- **macOS / Linux:**
  ```bash
  python3 -m venv venv
  source venv/bin/activate
  ```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure environment variables by copying `backend/.env.example` to `backend/.env` and updating your local MariaDB credentials and `JWT_SECRET`:

```ini
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=medislot

JWT_SECRET=change-this-to-a-random-secret-key
FLASK_DEBUG=True
FLASK_PORT=5000
CORS_ORIGIN=http://localhost:5173
```

Start the Flask server:

```bash
python app.py
```

The API will run at `http://localhost:5000` (health check: `GET http://localhost:5000/api/health`).

### 3. Frontend Setup & Run

Open a second terminal in the `frontend/` directory:

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

By default, the frontend sends API requests to `http://localhost:5000/api`. To point to a different backend URL, set `VITE_API_BASE_URL` in a `frontend/.env` file before starting Vite.

### 4. Running Backend Tests

From `backend/` with the virtual environment activated:

```bash
pytest
```

---

## 🗄️ Database Design

The project includes the following six tables:

1. **Patient** – Stores patient information.
2. **Doctor** – Stores doctor information.
3. **Specialization** – Stores medical specialization details.
4. **Availability_Slot** – Stores available appointment dates and time slots.
5. **Appointment** – Stores appointment booking details.
6. **Admin** – Stores administrator details.

Primary keys and foreign keys are used to establish relationships between the tables.

## 📚 DBMS Concepts Implemented

1. **CRUD Operations** – Create, Read, Update, and Delete records.
2. **Advanced SQL Queries** – Joins, subqueries, nested queries, and views.
3. **Normalization** – UNF, 1NF, 2NF, and 3NF.
4. **Transaction Management** – ACID properties using COMMIT and ROLLBACK.
5. **Concurrency Control** – Database locking to prevent multiple patients from booking the same appointment slot.

## 🎓 Project Information

**Project Name:** MediSlot

**Domain:** Healthcare

**Project Type:** Database Management System (DBMS) Mini Project

**Application Area:** Multi-Specialty Clinics

---

*Making clinic appointments simpler, smarter, and more convenient with MediSlot.*
