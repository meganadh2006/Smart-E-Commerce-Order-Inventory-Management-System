"""Flask application factory and API entrypoint."""

import os
from flask import Flask, jsonify
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from werkzeug.exceptions import HTTPException

from config import Config
from extensions import cors, db
import models  # noqa: F401
from routes import inventory_bp, products_bp


def create_app(config_object=Config) -> Flask:
    """Create and configure the Flask REST API application."""
    app = Flask(__name__)
    app.config.from_object(config_object)

    db.init_app(app)
    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config.get("CORS_ORIGINS", "*")}},
    )

    app.register_blueprint(products_bp)
    app.register_blueprint(inventory_bp)

    @app.get("/api/health")
    def health_check():
        """Verify API readiness and MySQL database connectivity."""
        try:
            db.session.execute(text("SELECT 1"))
            return jsonify({"status": "ok", "database": "connected"}), 200
        except SQLAlchemyError as exc:
            return (
                jsonify(
                    {
                        "status": "error",
                        "database": "disconnected",
                        "error": str(exc),
                    }
                ),
                500,
            )

    @app.errorhandler(HTTPException)
    def handle_http_exception(err: HTTPException):
        return (
            jsonify(
                {
                    "status": "error",
                    "error": err.description or err.name,
                    "code": err.code,
                }
            ),
            err.code or 500,
        )

    @app.errorhandler(Exception)
    def handle_unexpected_exception(err: Exception):
        return (
            jsonify(
                {
                    "status": "error",
                    "error": "Internal server error.",
                    "details": str(err) if app.debug else None,
                }
            ),
            500,
        )

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    debug = os.getenv("FLASK_DEBUG", "1") == "1"
    app.run(host="127.0.0.1", port=port, debug=debug)
