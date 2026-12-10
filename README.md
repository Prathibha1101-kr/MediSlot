# MediSlot

MediSlot is a responsive digital appointment scheduling demo for a multi-specialty clinic. Patients can search for doctors, view specialties, select available slots, and manage demo appointments. An administrator view summarizes appointments and schema records.

## Current Features

- Search for doctors by name, email, or specialization
- Filter doctors by 11 clinic specialties
- Browse profiles for 20 sample doctors
- Book appointments from available time slots
- View, complete, or cancel appointments
- Export appointment records as CSV
- Use a browser-only admin dashboard
- Store demo records in `localStorage`
- Run the complete frontend in Docker

## Technology

| Area | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript modules |
| Web server | Nginx |
| Containerization | Docker and Docker Compose |
| Demo storage | Browser `localStorage` |
| Planned backend | Python Flask |
| Planned database | MySQL |

## Project Structure

```text
MediSlot/
├── frontend/
│   ├── assets/
│   │   └── css/
│   ├── src/
│   │   ├── data/
│   │   ├── services/
│   │   ├── ui/
│   │   └── app.js
│   └── index.html
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── .dockerignore
└── README.md
```

## Run Locally

Use VS Code Live Server or any static HTTP server:

```powershell
cd frontend
npx --yes http-server -p 5500 -a 127.0.0.1
```

Open `http://127.0.0.1:5500/`.

## Run with Docker

Docker Desktop must be installed and running.

### Docker Compose

```powershell
docker compose up --build
```

Open `http://localhost:8080/`.

Stop the container:

```powershell
docker compose down
```

### Docker CLI

```powershell
docker build -t medislot .
docker run --name medislot -p 8080:80 medislot
```

Stop and remove the container:

```powershell
docker rm -f medislot
```

## Demo Data

The frontend includes 20 doctors, 11 specializations, 60 availability slots, and an initial empty patient/appointment dataset.

Data is saved under the browser local storage key:

```text
medislot_schema_demo_v1
```

To restore the demo catalog, remove that key using the browser developer tools and reload the page.

## Database Plan

The project is organized toward six core tables:

1. `Patients`
2. `Doctors`
3. `Specializations`
4. `Availability_Slots`
5. `Appointments`
6. `Admins`

Planned database concepts include CRUD operations, joins, subqueries, normalization, transactions, and concurrency control for duplicate-slot prevention.

## Development Status

The frontend and Docker deployment are currently implemented. Flask authentication, MySQL persistence, server-side booking validation, and production password/security handling have not yet been added.

> Demo only: appointment and patient data are stored in the current browser. Password hashes and authentication must be handled by a backend.
