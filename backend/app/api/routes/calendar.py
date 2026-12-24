
from pathlib import Path
from urllib.parse import urlencode
import os
from uuid import UUID

from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import RedirectResponse

from app.core.auth import get_current_user
from app.services.google_calendar_service import (
    create_authorization_url,
    complete_google_oauth,
)
from app.services.google_calendar_connection_service import (
    get_calendar_connection,
    disconnect_google_calendar,
)
from app.services.application_service import list_applications
from app.services.google_calendar_event_service import (
    sync_application_calendar_events,
)


BACKEND_DIR = Path(__file__).resolve().parents[3]
load_dotenv(BACKEND_DIR / ".env")

FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://localhost:3000",
).rstrip("/")

router = APIRouter()


@router.get("")
def get_google_calendar_status(
    current_user: dict = Depends(get_current_user),
):
    """Get the current user's Google Calendar connection status."""

    user_id = UUID(current_user["id"])
    return get_calendar_connection(user_id)


@router.get("/connect")
def connect_google_calendar(
    current_user: dict = Depends(get_current_user),
):
    """Start Google Calendar OAuth for the authenticated user."""

    user_id = UUID(current_user["id"])
    authorization_url = create_authorization_url(user_id)

    return {
        "authorization_url": authorization_url,
    }


@router.get("/callback")
def google_calendar_callback(
    code: str | None = Query(default=None),
    state: str | None = Query(default=None),
    error: str | None = Query(default=None),
):
    """Handle Google's OAuth callback."""

    if error:
        return RedirectResponse(
            url=f"{FRONTEND_URL}/dashboard/settings?"
            + urlencode({"calendar": "error"}),
            status_code=302,
        )

    if not code or not state:
        raise HTTPException(
            status_code=400,
            detail="Google authorization response is incomplete.",
        )

    complete_google_oauth(code, state)

    return RedirectResponse(
        url=f"{FRONTEND_URL}/dashboard/settings?"
        + urlencode({"calendar": "connected"}),
        status_code=302,
    )


@router.post("/sync")
def sync_calendar_events(
    current_user: dict = Depends(get_current_user),
):
    """Re-synchronise all application events with the user's preferences."""

    user_id = UUID(current_user["id"])
    connection = get_calendar_connection(user_id)

    if not connection.get("connected"):
        return {
            "status": "skipped",
            "synced_count": 0,
            "message": "Google Calendar is not connected.",
        }

    reminder_preferences = (
        (current_user.get("user_metadata") or {}).get("reminder_preferences")
    )

    applications = list_applications(user_id)
    synced_count = 0
    had_issue = False

    for application in applications:
        result = sync_application_calendar_events(
            application,
            user_id,
            reminder_preferences=reminder_preferences,
        )
        if result.get("status") in ("synced", "skipped"):
            synced_count += 1
        else:
            had_issue = True

    return {
        "status": "partial" if had_issue else "synced",
        "synced_count": synced_count,
        "message": (
            "Some Calendar events could not be synchronised."
            if had_issue
            else "Calendar events updated for your preferences."
        ),
    }


@router.delete("")
def disconnect_calendar(
    current_user: dict = Depends(get_current_user),
):
    """Disconnect the current user's Google Calendar account."""

    user_id = UUID(current_user["id"])
    return disconnect_google_calendar(user_id)
