
import os
from pathlib import Path

import psycopg
from dotenv import load_dotenv


# Load the backend .env file
BACKEND_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BACKEND_DIR / ".env")


def get_db_connection():
    """
    Create and return a PostgreSQL database connection.
    """
    database_url = os.getenv("DATABASE_URL")

    if not database_url:
        raise RuntimeError(
            "DATABASE_URL is missing. Check the backend .env file."
        )

    return psycopg.connect(database_url)
