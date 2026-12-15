from datetime import datetime
from flask import Blueprint, jsonify, request
from pymysql.err import IntegrityError

from database import db_transaction
from routes.auth import require_auth

slots_bp = Blueprint("slots", __name__)


def _serialize_slot(row):
    return {
        "Slot_ID": row["Slot_ID"],
        "Available_Date": str(row["Available_Date"]),
        "Start_Time": str(row["Start_Time"]),
        "End_Time": str(row["End_Time"]),
        "Status": row["Status"],
        "Doctor_ID": row["Doctor_ID"],
        "Admin_ID": row["Admin_ID"],
    }


@slots_bp.get("/api/slots")
def list_slots():
    doctor_id = request.args.get("doctor_id")
    date_str = request.args.get("date")
    include_booked = request.args.get("include_booked", "false").lower() == "true"

    if not doctor_id:
        return jsonify({"success": False, "error": "doctor_id query parameter is required"}), 400
    try:
        doctor_id_int = int(doctor_id)
    except ValueError:
        return jsonify({"success": False, "error": "doctor_id must be an integer"}), 400

    conditions = ["Doctor_ID = %s"]
    params = [doctor_id_int]

    if date_str:
        try:
            datetime.strptime(date_str, "%Y-%m-%d")
        except ValueError:
            return jsonify({"success": False, "error": "date must be YYYY-MM-DD"}), 400
        conditions.append("Available_Date = %s")
        params.append(date_str)

    if not include_booked:
        conditions.append("Status = 'Available'")

    query = f"""
        SELECT Slot_ID, Available_Date, Start_Time, End_Time, Status, Doctor_ID, Admin_ID
        FROM Availability_Slot
        WHERE {' AND '.join(conditions)}
        ORDER BY Available_Date, Start_Time
    """

    with db_transaction() as cursor:
        cursor.execute(query, tuple(params))
        rows = cursor.fetchall()

    return jsonify({"success": True, "slots": [_serialize_slot(r) for r in rows]}), 200


@slots_bp.post("/api/admin/slots")
@require_auth(allowed_roles=["admin"])
def create_slot():
    data = request.get_json(silent=True) or {}
    doctor_id = data.get("doctor_id")
    available_date = (data.get("available_date") or "").strip()
    start_time = (data.get("start_time") or "").strip()
    end_time = (data.get("end_time") or "").strip()
    manual_id = data.get("slot_id")
    admin_id = request.current_user["user_id"]

    if doctor_id is None or not available_date or not start_time or not end_time:
        return jsonify({
            "success": False,
            "error": "doctor_id, available_date, start_time, and end_time are required",
        }), 400

    try:
        doctor_id = int(doctor_id)
        slot_id = int(manual_id) if manual_id not in (None, "") else None
        datetime.strptime(available_date, "%Y-%m-%d")
        t_start = datetime.strptime(start_time[:5], "%H:%M").time()
        t_end = datetime.strptime(end_time[:5], "%H:%M").time()
    except ValueError:
        return jsonify({"success": False, "error": "Invalid date, time, or ID format"}), 400

    if t_end <= t_start:
        return jsonify({"success": False, "error": "end_time must be later than start_time"}), 400

    try:
        with db_transaction() as cursor:
            cursor.execute("SELECT Doctor_ID FROM Doctor WHERE Doctor_ID = %s", (doctor_id,))
            if not cursor.fetchone():
                return jsonify({"success": False, "error": "Doctor not found"}), 404

            if slot_id is None:
                cursor.execute("SELECT COALESCE(MAX(Slot_ID), 0) + 1 AS next_id FROM Availability_Slot FOR UPDATE")
                slot_id = cursor.fetchone()["next_id"]

            cursor.execute(
                """
                INSERT INTO Availability_Slot
                    (Slot_ID, Available_Date, Start_Time, End_Time, Status, Doctor_ID, Admin_ID)
                VALUES (%s, %s, %s, %s, 'Available', %s, %s)
                """,
                (slot_id, available_date, t_start.strftime("%H:%M:%S"), t_end.strftime("%H:%M:%S"), doctor_id, admin_id),
            )
    except IntegrityError as exc:
        return jsonify({"success": False, "error": f"Slot conflict or duplicate ID: {exc.args[1]}"}), 409

    return jsonify({
        "success": True,
        "message": "Availability slot created successfully",
        "slot_id": slot_id,
    }), 201
