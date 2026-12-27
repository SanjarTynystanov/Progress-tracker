import os

from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from auth import auth_bp
from db import init_db
from stats import stats_bp
from tasks import tasks_bp


def create_app():
    app = Flask(__name__)
    app.config["JWT_SECRET_KEY"] = os.environ.get(
        "JWT_SECRET_KEY", "development-only-insecure-key-change-me"
    )

    CORS(app)
    JWTManager(app)

    app.register_blueprint(auth_bp, url_prefix="/api")
    app.register_blueprint(tasks_bp, url_prefix="/api")
    app.register_blueprint(stats_bp, url_prefix="/api")

    init_db()
    return app


app = create_app()


if __name__ == "__main__":
    app.run(debug=True)
