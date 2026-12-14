"""Shared Flask extensions instantiated without binding to a specific app."""

from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()
cors = CORS()
