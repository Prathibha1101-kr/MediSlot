import os
from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS

from routes.appointments import appointments_bp
from routes.auth import auth_bp
from routes.doctors import doctors_bp
from routes.slots import slots_bp

load_dotenv()


def create_app():
    app = Flask(__name__)
    cors_origin = os.getenv("CORS_ORIGIN", "http://localhost:5173")
    CORS(app, resources={r"/api/*": {"origins": cors_origin}})

    app.register_blueprint(auth_bp)
    app.register_blueprint(doctors_bp)
    app.register_blueprint(slots_bp)
    app.register_blueprint(appointments_bp)

    @app.get("/api/health")
    def health():
        return jsonify({"success": True, "status": "ok"}), 200

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("FLASK_PORT", "5000"))
    debug = os.getenv("FLASK_DEBUG", "True").lower() == "true"
    app.run(host="0.0.0.0", port=port, debug=debug)
