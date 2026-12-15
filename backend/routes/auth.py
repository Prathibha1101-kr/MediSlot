import os
import re
from datetime import datetime, timedelta, timezone
from functools import wraps
import jwt
from flask import Blueprint, jsonify, request
from pymysql.err import IntegrityError
from werkzeug.security import check_password_hash, generate_password_hash

from database import db_transaction

auth_bp = Blueprint("auth", __name__)

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _jwt_secret():
    return os.getenv("JWT_SECRET", "dev-medislot-secret")


def create_token(user_id, role, name, email):
    payload = {
        "sub": str(user_id),
        "user_id": user_id,
        "role": role,
        "name": name,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=12),
    }
    return jwt.encode(payload, _jwt_secret(), algorithm="HS256")


def require_auth(allowed_roles=None):
    """Decorator enforcing Bearer JWT authentication and optional role authorization."""
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            auth_header = request.headers.get("Authorization", "")
            if not auth_header.startswith("Bearer "):
                return jsonify({"success": False, "error": "Authentication required"}), 401
            token = auth_header.split(" ", 1)[1].strip()
            try:
                claims = jwt.decode(token, _jwt_secret(), algorithms=["HS256"])
            except jwt.PyJWTError:
                return jsonify({"success": False, "error": "Invalid or expired token"}), 401

            if allowed_roles and claims.get("role") not in allowed_roles:
                return jsonify({"success": False, "error": "Forbidden for your role"}), 403

            request.current_user = claims
            return fn(*args, **kwargs)
        return wrapper
    return decorator


@auth_bp.post("/api/register")
def register_patient():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    phone = (data.get("phone") or "").strip()
    password = data.get("password") or ""

    if not name or not email or not phone or not password:
        return jsonify({"success": False, "error": "Name, email, phone, and password are required"}), 400
    if not EMAIL_REGEX.match(email):
        return jsonify({"success": False, "error": "Invalid email format"}), 400
    if len(password) < 6:
        return jsonify({"success": False, "error": "Password must be at least 6 characters"}), 400

    password_hash = generate_password_hash(password)

    try:
        with db_transaction() as cursor:
            cursor.execute("SELECT Patient_ID FROM Patient WHERE Email = %s", (email,))
            if cursor.fetchone():
                return jsonify({"success": False, "error": "Email is already registered"}), 409

            cursor.execute("SELECT COALESCE(MAX(Patient_ID), 0) + 1 AS next_id FROM Patient FOR UPDATE")
            patient_id = cursor.fetchone()["next_id"]

            cursor.execute(
                """
                INSERT INTO Patient (Patient_ID, Name, Email, Phone, Password_Hash)
                VALUES (%s, %s, %s, %s, %s)
                """,
                (patient_id, name, email, phone, password_hash),
            )
    except IntegrityError:
        return jsonify({"success": False, "error": "Email is already registered"}), 409

    token = create_token(patient_id, "patient", name, email)
    return jsonify({
        "success": True,
        "message": "Patient registered successfully",
        "token": token,
        "user": {
            "id": patient_id,
            "name": name,
            "email": email,
            "phone": phone,
            "role": "patient",
        },
    }), 201


@auth_bp.post("/api/login")
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    role = (data.get("role") or "patient").strip().lower()

    if not email or not password:
        return jsonify({"success": False, "error": "Email and password are required"}), 400
    if role not in ("patient", "admin"):
        return jsonify({"success": False, "error": "Role must be 'patient' or 'admin'"}), 400

    with db_transaction() as cursor:
        if role == "admin":
            cursor.execute(
                "SELECT Admin_ID AS id, Name AS name, Email AS email, Password_Hash FROM Admin WHERE Email = %s",
                (email,),
            )
        else:
            cursor.execute(
                "SELECT Patient_ID AS id, Name AS name, Email AS email, Phone AS phone, Password_Hash FROM Patient WHERE Email = %s",
                (email,),
            )
        user = cursor.fetchone()

    if not user or not check_password_hash(user["Password_Hash"], password):
        return jsonify({"success": False, "error": "Invalid email or password"}), 401

    token = create_token(user["id"], role, user["name"], user["email"])
    return jsonify({
        "success": True,
        "message": "Login successful",
        "token": token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "role": role,
        },
    }), 200
