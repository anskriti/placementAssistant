
from uuid import UUID

from fastapi import HTTPException

from app.core.database import get_db_connection


def get_calendar_connection(user_id: UUID):
    """Return the connected Google account details for one user."""

    try:
        with get_db_connection() as connection:
            result = connection.execute(
                """
                SELECT google_email, connected_at
                FROM public.google_calendar_connections
                WHERE user_id = %s
                """,
                (user_id,),
            ).fetchone()

        if not result:
            return {
                "connected": False,
                "google_email": None,
                "connected_at": None,
            }

        return {
            "connected": True,
            "google_email": result[0],
            "connected_at": result[1].isoformat() if result[1] else None,
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve Google Calendar connection status.",
        )


def disconnect_google_calendar(user_id: UUID):
    """Remove the Google Calendar connection belonging to one user."""

    try:
        with get_db_connection() as connection:
            connection.execute(
                """
                DELETE FROM public.google_calendar_connections
                WHERE user_id = %s
                """,
                (user_id,),
            )

            connection.execute(
                """
                DELETE FROM public.google_calendar_oauth_states
                WHERE user_id = %s
                """,
                (user_id,),
            )

        return {"disconnected": True}

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to disconnect Google Calendar.",
        )
