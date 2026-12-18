import sys
from contextlib import contextmanager
from pathlib import Path
from unittest.mock import MagicMock

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app import create_app  # noqa: E402
from routes.auth import create_token  # noqa: E402


@pytest.fixture
def client():
    app = create_app()
    app.config["TESTING"] = True
    with app.test_client() as c:
        yield c


def _mock_tx(monkeypatch, module_path, cursor):
    @contextmanager
    def fake_tx():
        yield cursor

    monkeypatch.setattr(module_path, fake_tx)


def test_health(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.get_json()["status"] == "ok"


def test_register_duplicate_email_returns_409(client, monkeypatch):
    cursor = MagicMock()
    cursor.fetchone.return_value = {"Patient_ID": 1}
    _mock_tx(monkeypatch, "routes.auth.db_transaction", cursor)

    res = client.post("/api/register", json={
        "name": "Test User",
        "email": "dup@example.com",
        "phone": "9999999999",
        "password": "password123",
    })
    assert res.status_code == 409


def test_register_invalid_email_returns_400(client):
    res = client.post("/api/register", json={
        "name": "Test User",
        "email": "not-an-email",
        "phone": "9999999999",
        "password": "password123",
    })
    assert res.status_code == 400


def test_book_appointment_requires_auth_401(client):
    res = client.post("/api/appointments", json={"patient_id": 1, "slot_id": 2, "reason": "Checkup"})
    assert res.status_code == 401


def test_book_appointment_unavailable_slot_returns_409(client, monkeypatch):
    cursor = MagicMock()
    cursor.fetchone.side_effect = [
        {"Patient_ID": 1},
        {"Slot_ID": 2, "Status": "Booked"},
    ]
    _mock_tx(monkeypatch, "routes.appointments.db_transaction", cursor)
    token = create_token(1, "patient", "Aarav", "aarav@example.com")

    res = client.post(
        "/api/appointments",
        json={"patient_id": 1, "slot_id": 2, "reason": "Checkup"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res.status_code == 409


def test_book_appointment_success_201(client, monkeypatch):
    cursor = MagicMock()
    cursor.fetchone.side_effect = [
        {"Patient_ID": 1},
        {"Slot_ID": 2, "Status": "Available"},
        {"next_id": 6},
    ]
    _mock_tx(monkeypatch, "routes.appointments.db_transaction", cursor)
    token = create_token(1, "patient", "Aarav", "aarav@example.com")

    res = client.post(
        "/api/appointments",
        json={"patient_id": 1, "slot_id": 2, "reason": "Routine consultation"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res.status_code == 201
    assert res.get_json()["appointment_id"] == 6


def test_admin_endpoint_forbids_patient_403(client):
    token = create_token(1, "patient", "Aarav", "aarav@example.com")
    res = client.post(
        "/api/admin/doctors",
        json={"name": "Dr. X", "email": "x@medislot.local", "phone": "123", "specialization_id": 1},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res.status_code == 403


def test_get_missing_doctor_returns_404(client, monkeypatch):
    cursor = MagicMock()
    cursor.fetchone.return_value = None
    _mock_tx(monkeypatch, "routes.doctors.db_transaction", cursor)

    res = client.get("/api/doctors/999")
    assert res.status_code == 404


def test_delete_doctor_requires_admin_403(client):
    token = create_token(1, "patient", "Aarav", "aarav@example.com")
    res = client.delete("/api/admin/doctors/1", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 403


def test_delete_doctor_success_200(client, monkeypatch):
    cursor = MagicMock()
    cursor.fetchone.return_value = {"Doctor_ID": 6, "Name": "Dr. Test"}
    _mock_tx(monkeypatch, "routes.doctors.db_transaction", cursor)
    token = create_token(1, "admin", "Kavita", "kavita.admin@medislot.local")

    res = client.delete("/api/admin/doctors/6", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert res.get_json()["success"] is True
