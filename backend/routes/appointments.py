from flask import Blueprint, jsonify, request
from pymysql.err import OperationalError

from database import db_transaction
from routes.auth import require_auth

appointments_bp = Blueprint("appointments", __name__)


def _serialize_appointment(row):
    return {
        "Appointment_ID": row["Appointment_ID"],
        "Booking_Date": str(row["Booking_Date"]),
        "Appointment_Status": row["Appointment_Status"],
        "Reason": row["Reason"],
        "Patient_ID": row["Patient_ID"],
        "Patient_Name": row.get("Patient_Name"),
        "Doctor_ID": row.get("Doctor_ID"),
        "Doctor_Name": row.get("Doctor_Name"),
        "Specialization_Name": row.get("Specialization_Name"),
        "Slot_ID": row["Slot_ID"],
        "Available_Date": str(row["Available_Date"]) if row.get("Available_Date") else None,
        "Start_Time": str(row["Start_Time"]) if row.get("Start_Time") else None,
        "End_Time": str(row["End_Time"]) if row.get("End_Time") else None,
    }


@appointments_bp.post("/api/appointments")
@require_auth(allowed_roles=["patient"])
def book_appointment():
    data = request.get_json(silent=True) or {}
    patient_id = data.get("patient_id") or request.current_user["user_id"]
    slot_id = data.get("slot_id")
    reason = (data.get("reason") or "").strip()

    try:
        patient_id = int(patient_id)
        slot_id = int(slot_id)
    except (TypeError, ValueError):
        return jsonify({"success": False, "error": "Valid patient_id and slot_id are required"}), 400

    if patient_id != request.current_user["user_id"]:
        return jsonify({"success": False, "error": "Cannot book on behalf of another patient"}), 403
    if not reason:
        return jsonify({"success": False, "error": "Reason for appointment is required"}), 400

    try:
        with db_transaction() as cursor:
            cursor.execute("SELECT Patient_ID FROM Patient WHERE Patient_ID = %s", (patient_id,))
            if not cursor.fetchone():
                return jsonify({"success": False, "error": "Patient not found"}), 404

            # Row lock prevents concurrent double-booking of the same slot
            cursor.execute(
                "SELECT Slot_ID, Status FROM Availability_Slot WHERE Slot_ID = %s FOR UPDATE",
                (slot_id,),
            )
            slot = cursor.fetchone()
            if not slot:
                return jsonify({"success": False, "error": "Slot not found"}), 404
            if slot["Status"] != "Available":
                return jsonify({"success": False, "error": "Slot is no longer available"}), 409

            cursor.execute("SELECT COALESCE(MAX(Appointment_ID), 0) + 1 AS next_id FROM Appointment FOR UPDATE")
            appointment_id = cursor.fetchone()["next_id"]

            cursor.execute(
                """
                INSERT INTO Appointment (Appointment_ID, Appointment_Status, Reason, Patient_ID, Slot_ID)
                VALUES (%s, 'Booked', %s, %s, %s)
                """,
                (appointment_id, reason, patient_id, slot_id),
            )
            cursor.execute(
                "UPDATE Availability_Slot SET Status = 'Booked' WHERE Slot_ID = %s",
                (slot_id,),
            )
    except OperationalError as exc:
        if exc.args and exc.args[0] == 1644:
            return jsonify({"success": False, "error": "Slot already has an active appointment"}), 409
        raise

    return jsonify({
        "success": True,
        "message": "Appointment booked successfully",
        "appointment_id": appointment_id,
    }), 201


@appointments_bp.get("/api/appointments")
@require_auth(allowed_roles=["patient"])
def get_patient_appointments():
    patient_id_param = request.args.get("patient_id") or request.current_user["user_id"]
    try:
        patient_id = int(patient_id_param)
    except ValueError:
        return jsonify({"success": False, "error": "patient_id must be an integer"}), 400

    if patient_id != request.current_user["user_id"]:
        return jsonify({"success": False, "error": "Forbidden: cannot view another patient's appointments"}), 403

    with db_transaction() as cursor:
        cursor.execute(
            """
            SELECT * FROM v_appointment_details
            WHERE Patient_ID = %s
            ORDER BY Available_Date DESC, Start_Time DESC, Appointment_ID DESC
            """,
            (patient_id,),
        )
        rows = cursor.fetchall()

    return jsonify({"success": True, "appointments": [_serialize_appointment(r) for r in rows]}), 200


@appointments_bp.get("/api/admin/appointments")
@require_auth(allowed_roles=["admin"])
def get_all_appointments():
    with db_transaction() as cursor:
        cursor.execute(
            """
            SELECT * FROM v_appointment_details
            ORDER BY Available_Date DESC, Start_Time DESC, Appointment_ID DESC
            """
        )
        rows = cursor.fetchall()
    return jsonify({"success": True, "appointments": [_serialize_appointment(r) for r in rows]}), 200


@appointments_bp.patch("/api/appointments/<int:appointment_id>/cancel")
@require_auth(allowed_roles=["patient"])
def cancel_appointment(appointment_id):
    patient_id = request.current_user["user_id"]

    with db_transaction() as cursor:
        cursor.execute(
            """
            SELECT Appointment_ID, Appointment_Status, Patient_ID, Slot_ID
            FROM Appointment
            WHERE Appointment_ID = %s
            FOR UPDATE
            """,
            (appointment_id,),
        )
        appt = cursor.fetchone()
        if not appt:
            return jsonify({"success": False, "error": "Appointment not found"}), 404
        if appt["Patient_ID"] != patient_id:
            return jsonify({"success": False, "error": "Forbidden: cannot cancel another patient's appointment"}), 403
        if appt["Appointment_Status"] == "Cancelled":
            return jsonify({"success": False, "error": "Appointment is already cancelled"}), 400

        cursor.execute(
            "UPDATE Appointment SET Appointment_Status = 'Cancelled' WHERE Appointment_ID = %s",
            (appointment_id,),
        )
        cursor.execute(
            "UPDATE Availability_Slot SET Status = 'Available' WHERE Slot_ID = %s",
            (appt["Slot_ID"],),
        )

    return jsonify({"success": True, "message": "Appointment cancelled successfully"}), 200


@appointments_bp.patch("/api/appointments/<int:appointment_id>/reschedule")
@require_auth(allowed_roles=["patient"])
def reschedule_appointment(appointment_id):
    data = request.get_json(silent=True) or {}
    new_slot_id = data.get("new_slot_id") or data.get("slot_id")
    patient_id = request.current_user["user_id"]

    try:
        new_slot_id = int(new_slot_id)
    except (TypeError, ValueError):
        return jsonify({"success": False, "error": "Valid new_slot_id is required"}), 400

    try:
        with db_transaction() as cursor:
            cursor.execute(
                """
                SELECT Appointment_ID, Appointment_Status, Patient_ID, Slot_ID
                FROM Appointment
                WHERE Appointment_ID = %s
                FOR UPDATE
                """,
                (appointment_id,),
            )
            appt = cursor.fetchone()
            if not appt:
                return jsonify({"success": False, "error": "Appointment not found"}), 404
            if appt["Patient_ID"] != patient_id:
                return jsonify({"success": False, "error": "Forbidden: cannot reschedule another patient's appointment"}), 403
            if appt["Appointment_Status"] != "Booked":
                return jsonify({"success": False, "error": "Only active booked appointments can be rescheduled"}), 400
            if appt["Slot_ID"] == new_slot_id:
                return jsonify({"success": False, "error": "Appointment is already assigned to this slot"}), 400

            # Lock new slot and verify availability
            cursor.execute(
                "SELECT Slot_ID, Status FROM Availability_Slot WHERE Slot_ID = %s FOR UPDATE",
                (new_slot_id,),
            )
            new_slot = cursor.fetchone()
            if not new_slot:
                return jsonify({"success": False, "error": "New slot not found"}), 404
            if new_slot["Status"] != "Available":
                return jsonify({"success": False, "error": "New slot is no longer available"}), 409

            old_slot_id = appt["Slot_ID"]
            cursor.execute(
                "UPDATE Availability_Slot SET Status = 'Available' WHERE Slot_ID = %s",
                (old_slot_id,),
            )
            cursor.execute(
                "UPDATE Availability_Slot SET Status = 'Booked' WHERE Slot_ID = %s",
                (new_slot_id,),
            )
            cursor.execute(
                "UPDATE Appointment SET Slot_ID = %s WHERE Appointment_ID = %s",
                (new_slot_id, appointment_id),
            )
    except OperationalError as exc:
        if exc.args and exc.args[0] == 1644:
            return jsonify({"success": False, "error": "New slot already has an active appointment"}), 409
        raise

    return jsonify({
        "success": True,
        "message": "Appointment rescheduled successfully",
        "slot_id": new_slot_id,
    }), 200
