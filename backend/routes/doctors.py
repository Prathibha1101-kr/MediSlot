import re
from flask import Blueprint, jsonify, request
from pymysql.err import IntegrityError

from database import db_transaction
from routes.auth import require_auth

doctors_bp = Blueprint("doctors", __name__)
EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


@doctors_bp.get("/api/specializations")
def list_specializations():
    with db_transaction() as cursor:
        cursor.execute(
            """
            SELECT Specialization_ID, Specialization_Name, Description
            FROM Specialization
            ORDER BY Specialization_Name
            """
        )
        rows = cursor.fetchall()
    return jsonify({"success": True, "specializations": rows}), 200


@doctors_bp.get("/api/doctors")
def list_doctors():
    spec_id = request.args.get("specialization_id")
    with db_transaction() as cursor:
        if spec_id:
            try:
                spec_id_int = int(spec_id)
            except ValueError:
                return jsonify({"success": False, "error": "specialization_id must be an integer"}), 400
            cursor.execute(
                """
                SELECT d.Doctor_ID, d.Name, d.Email, d.Phone,
                       d.Specialization_ID, s.Specialization_Name, d.Admin_ID
                FROM Doctor d
                JOIN Specialization s ON d.Specialization_ID = s.Specialization_ID
                WHERE d.Specialization_ID = %s
                ORDER BY d.Name
                """,
                (spec_id_int,),
            )
        else:
            cursor.execute(
                """
                SELECT d.Doctor_ID, d.Name, d.Email, d.Phone,
                       d.Specialization_ID, s.Specialization_Name, d.Admin_ID
                FROM Doctor d
                JOIN Specialization s ON d.Specialization_ID = s.Specialization_ID
                ORDER BY d.Name
                """
            )
        rows = cursor.fetchall()
    return jsonify({"success": True, "doctors": rows}), 200


@doctors_bp.get("/api/doctors/<int:doctor_id>")
def get_doctor(doctor_id):
    with db_transaction() as cursor:
        cursor.execute(
            """
            SELECT d.Doctor_ID, d.Name, d.Email, d.Phone,
                   d.Specialization_ID, s.Specialization_Name, d.Admin_ID
            FROM Doctor d
            JOIN Specialization s ON d.Specialization_ID = s.Specialization_ID
            WHERE d.Doctor_ID = %s
            """,
            (doctor_id,),
        )
        doctor = cursor.fetchone()
    if not doctor:
        return jsonify({"success": False, "error": "Doctor not found"}), 404
    return jsonify({"success": True, "doctor": doctor}), 200


@doctors_bp.post("/api/admin/doctors")
@require_auth(allowed_roles=["admin"])
def create_doctor():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    phone = (data.get("phone") or "").strip()
    specialization_id = data.get("specialization_id")
    manual_id = data.get("doctor_id")
    admin_id = request.current_user["user_id"]

    if not name or not email or not phone or specialization_id is None:
        return jsonify({"success": False, "error": "name, email, phone, and specialization_id are required"}), 400
    if not EMAIL_REGEX.match(email):
        return jsonify({"success": False, "error": "Invalid email format"}), 400

    try:
        specialization_id = int(specialization_id)
        doctor_id = int(manual_id) if manual_id not in (None, "") else None
    except ValueError:
        return jsonify({"success": False, "error": "IDs must be integers"}), 400

    try:
        with db_transaction() as cursor:
            cursor.execute(
                "SELECT Specialization_ID FROM Specialization WHERE Specialization_ID = %s",
                (specialization_id,),
            )
            if not cursor.fetchone():
                return jsonify({"success": False, "error": "Specialization not found"}), 404

            if doctor_id is None:
                cursor.execute("SELECT COALESCE(MAX(Doctor_ID), 0) + 1 AS next_id FROM Doctor FOR UPDATE")
                doctor_id = cursor.fetchone()["next_id"]

            cursor.execute(
                """
                INSERT INTO Doctor (Doctor_ID, Name, Email, Phone, Specialization_ID, Admin_ID)
                VALUES (%s, %s, %s, %s, %s, %s)
                """,
                (doctor_id, name, email, phone, specialization_id, admin_id),
            )
    except IntegrityError as exc:
        return jsonify({"success": False, "error": f"Duplicate or invalid doctor record: {exc.args[1]}"}), 409

    return jsonify({
        "success": True,
        "message": "Doctor created successfully",
        "doctor_id": doctor_id,
    }), 201


@doctors_bp.delete("/api/admin/doctors/<int:doctor_id>")
@require_auth(allowed_roles=["admin"])
def delete_doctor(doctor_id):
    with db_transaction() as cursor:
        cursor.execute(
            "SELECT Doctor_ID, Name FROM Doctor WHERE Doctor_ID = %s FOR UPDATE",
            (doctor_id,),
        )
        doctor = cursor.fetchone()
        if not doctor:
            return jsonify({"success": False, "error": "Doctor not found"}), 404

        # Clean up dependent appointments and availability slots in FK-safe order
        cursor.execute(
            """
            DELETE a FROM Appointment a
            JOIN Availability_Slot s ON a.Slot_ID = s.Slot_ID
            WHERE s.Doctor_ID = %s
            """,
            (doctor_id,),
        )
        cursor.execute("DELETE FROM Availability_Slot WHERE Doctor_ID = %s", (doctor_id,))
        cursor.execute("DELETE FROM Doctor WHERE Doctor_ID = %s", (doctor_id,))

    return jsonify({
        "success": True,
        "message": f"Doctor '{doctor['Name']}' deleted successfully",
    }), 200
