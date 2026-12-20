# MediSlot

A full-stack medical appointment booking application with a Flask + MariaDB backend and a React (Vite + Tailwind CSS) frontend.

## Project Structure

```text
medslot/
├── backend/          # Flask REST API, PyMySQL database layer, and pytest suite
├── database/         # MariaDB schema, sample data, and reference SQL queries
└── frontend/         # React + Vite + Tailwind CSS client
```

## Prerequisites

- **Python** 3.10+
- **Node.js** 18+ and **npm**
- **MariaDB** (or MySQL) running locally

---

## 1. Database Setup

Create the `medislot` database and tables by running `database/schema.sql`, then optionally load sample data from `database/sample_data.sql`:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/sample_data.sql
```

> **Demo accounts** (when `database/sample_data.sql` is loaded):
> - **Admin:** `kavita.admin@medislot.local` / `Admin@123`
> - **Patient:** `aarav.sharma@example.com` / `Patient@123`

---

## 2. Backend Setup & Run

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

---

## 3. Frontend Setup & Run

Open a second terminal in the `frontend/` directory:

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

By default, the frontend sends API requests to `http://localhost:5000/api`. To point to a different backend URL, set `VITE_API_BASE_URL` in a `frontend/.env` file before starting Vite.

---

## Running Backend Tests

From `backend/` with the virtual environment activated:

```bash
pytest
```
