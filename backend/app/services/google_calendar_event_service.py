
from datetime import date, datetime, timedelta
from uuid import UUID

import httpx
from fastapi import HTTPException

from app.core.database import get_db_connection
from app.services.google_calendar_service import (
    refresh_google_access_token,
)


GOOGLE_CALENDAR_EVENTS_URL = (
    "https://www.googleapis.com/calendar/v3/calendars/primary/events"
)

EVENT_CONFIG = {
    "deadline": {
        "title": "Application deadline",
        "reminder_minutes": 2880,
    },
    "interview": {
        "title": "Interview",
        "reminder_minutes": 1440,
    },
    "follow_up": {
        "title": "Application follow-up",
        "reminder_minutes": 0,
    },
}


def _normalise_date(value):
    """Convert a date or ISO date string into a date object."""

    if value is None:
        return None

    if isinstance(value, datetime):
        return value.date()

    if isinstance(value, date):
        return value

    if isinstance(value, str):
        return date.fromisoformat(value[:10])

    raise ValueError("Unsupported application date format.")


def _normalise_reminder_preferences(reminder_preferences=None) -> dict[str, bool]:
    """Return effective boolean flags for each supported event type."""

    prefs = {
        "deadline": True,
        "interview": True,
        "follow_up": True,
    }

    if isinstance(reminder_preferences, dict):
        for event_type in prefs:
            if event_type in reminder_preferences:
                prefs[event_type] = bool(reminder_preferences[event_type])

    return prefs


def _get_application_events(application, reminder_preferences=None):
    """Build the Calendar events required by an application."""

    prefs = _normalise_reminder_preferences(reminder_preferences)

    company = application.get("company", "Company")
    role = application.get("role", "Job application")

    description = "\n".join(
        [
            f"Company: {company}",
            f"Role: {role}",
            f"Location: {application.get('location') or 'Not specified'}",
            f"Application status: {application.get('status') or 'Not specified'}",
            "",
            "Reminder created by KARMAKHETRA.",
        ]
    )

    events = {}

    date_fields = {
        "deadline": "deadline",
        "interview": "interviewDate",
        "follow_up": "followUpDate",
    }

    for event_type, field in date_fields.items():
        if not prefs.get(event_type, True):
            continue

        event_date = _normalise_date(application.get(field))

        if event_date is None:
            continue

        config = EVENT_CONFIG[event_type]

        events[event_type] = {
            "summary": f"{config['title']}: {company} — {role}",
            "description": description,
            "start": {
                "date": event_date.isoformat(),
            },
            "end": {
                "date": (event_date + timedelta(days=1)).isoformat(),
            },
            "reminders": {
                "useDefault": False,
                "overrides": [
                    {
                        "method": "popup",
                        "minutes": config["reminder_minutes"],
                    }
                ],
            },
        }

    return events


def _get_existing_mapping(user_id, application_id, event_type):
    with get_db_connection() as connection:
        return connection.execute(
            """
            SELECT google_event_id
            FROM public.google_calendar_events
            WHERE user_id = %s
              AND application_id = %s
              AND event_type = %s
            """,
            (user_id, application_id, event_type),
        ).fetchone()


def _prepare_mapping(user_id, application_id, event_type):
    """Create or retrieve the mapping for one application event."""

    with get_db_connection() as connection:
        result = connection.execute(
            """
            INSERT INTO public.google_calendar_events (
                user_id,
                application_id,
                event_type,
                sync_status
            )
            VALUES (%s, %s, %s, 'pending')

            ON CONFLICT (application_id, event_type)
            DO UPDATE SET
                sync_status = 'pending',
                last_error = NULL,
                updated_at = NOW()

            RETURNING google_event_id
            """,
            (user_id, application_id, event_type),
        ).fetchone()

    return result[0] if result else None


def _update_mapping(
    user_id,
    application_id,
    event_type,
    google_event_id,
    sync_status,
    error=None,
):
    with get_db_connection() as connection:
        connection.execute(
            """
            UPDATE public.google_calendar_events
            SET
                google_event_id = %s,
                sync_status = %s,
                last_error = %s,
                last_synced_at = CASE
                    WHEN %s = 'synced' THEN NOW()
                    ELSE last_synced_at
                END,
                updated_at = NOW()
            WHERE user_id = %s
              AND application_id = %s
              AND event_type = %s
            """,
            (
                google_event_id,
                sync_status,
                error,
                sync_status,
                user_id,
                application_id,
                event_type,
            ),
        )


def _google_request(method, access_token, url, **kwargs):
    response = httpx.request(
        method,
        url,
        headers={
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json",
        },
        timeout=20.0,
        **kwargs,
    )

    response.raise_for_status()

    if response.status_code == 204:
        return {}

    return response.json()


def _sync_one_event(
    user_id,
    application_id,
    event_type,
    event_data,
    access_token,
):
    """Create or update one Google Calendar event."""

    google_event_id = _prepare_mapping(
        user_id,
        application_id,
        event_type,
    )

    try:
        if google_event_id:
            try:
                result = _google_request(
                    "PATCH",
                    access_token,
                    f"{GOOGLE_CALENDAR_EVENTS_URL}/{google_event_id}",
                    json=event_data,
                )

            except httpx.HTTPStatusError as error:
                if error.response.status_code not in (404, 410):
                    raise

                # The previously stored Google event no longer exists.
                result = _google_request(
                    "POST",
                    access_token,
                    GOOGLE_CALENDAR_EVENTS_URL,
                    json=event_data,
                )

        else:
            result = _google_request(
                "POST",
                access_token,
                GOOGLE_CALENDAR_EVENTS_URL,
                json=event_data,
            )

        new_event_id = result.get("id")

        if not new_event_id:
            raise RuntimeError(
                "Google did not return a Calendar event ID."
            )

        _update_mapping(
            user_id,
            application_id,
            event_type,
            new_event_id,
            "synced",
        )

        return True

    except Exception as error:
        _update_mapping(
            user_id,
            application_id,
            event_type,
            google_event_id,
            "failed",
            str(error)[:1000],
        )

        return False


def _delete_one_event(
    user_id,
    application_id,
    event_type,
    access_token,
):
    """Delete an existing Google Calendar event."""

    mapping = _get_existing_mapping(
        user_id,
        application_id,
        event_type,
    )

    if not mapping:
        return True

    google_event_id = mapping[0]

    if not google_event_id:
        with get_db_connection() as connection:
            connection.execute(
                """
                DELETE FROM public.google_calendar_events
                WHERE user_id = %s
                  AND application_id = %s
                  AND event_type = %s
                """,
                (user_id, application_id, event_type),
            )

        return True

    try:
        response = httpx.delete(
            f"{GOOGLE_CALENDAR_EVENTS_URL}/{google_event_id}",
            headers={
                "Authorization": f"Bearer {access_token}",
            },
            timeout=20.0,
        )

        if response.status_code not in (200, 204, 404, 410):
            response.raise_for_status()

        with get_db_connection() as connection:
            connection.execute(
                """
                DELETE FROM public.google_calendar_events
                WHERE user_id = %s
                  AND application_id = %s
                  AND event_type = %s
                """,
                (user_id, application_id, event_type),
            )

        return True

    except Exception as error:
        _update_mapping(
            user_id,
            application_id,
            event_type,
            google_event_id,
            "delete_pending",
            str(error)[:1000],
        )

        return False


def sync_application_calendar_events(
    application: dict,
    user_id: UUID,
    reminder_preferences: dict | None = None,
):
    """
    Synchronise an application's deadline, interview and
    follow-up dates with the user's Google Calendar.

    Events for disabled reminder preferences are skipped or removed.
    Calendar errors never interrupt Application Tracker CRUD.
    """

    application_id = UUID(str(application["id"]))

    try:
        events = _get_application_events(
            application,
            reminder_preferences=reminder_preferences,
        )

    except Exception:
        return {
            "status": "failed",
            "message": "Unable to prepare application calendar events.",
        }

    # Check whether there is anything to create or update.
    try:
        with get_db_connection() as connection:
            mappings = connection.execute(
                """
                SELECT event_type
                FROM public.google_calendar_events
                WHERE user_id = %s
                  AND application_id = %s
                """,
                (user_id, application_id),
            ).fetchall()

        existing_types = {row[0] for row in mappings}

    except Exception:
        return {
            "status": "failed",
            "message": "Unable to retrieve Calendar event mappings.",
        }

    if not events and not existing_types:
        return {
            "status": "skipped",
            "message": "No application dates require Calendar reminders.",
        }

    try:
        access_token = refresh_google_access_token(user_id)

    except HTTPException as error:
        return {
            "status": "failed",
            "message": str(error.detail),
        }

    results = []

    # Create or update events for dates that are present.
    for event_type, event_data in events.items():
        success = _sync_one_event(
            user_id,
            application_id,
            event_type,
            event_data,
            access_token,
        )

        results.append(success)

    # Remove events for dates that have been cleared.
    for event_type in existing_types - set(events.keys()):
        success = _delete_one_event(
            user_id,
            application_id,
            event_type,
            access_token,
        )

        results.append(success)

    if all(results):
        return {
            "status": "synced",
            "message": "Application Calendar events synchronised.",
        }

    return {
        "status": "partial",
        "message": "Some Calendar events could not be synchronised.",
    }


def delete_application_calendar_events(
    application_id: UUID,
    user_id: UUID,
):
    """
    Delete all Google Calendar events belonging to an application.

    This should be called before deleting the application record.
    Failed deletions are retained as delete_pending mappings.
    """

    try:
        with get_db_connection() as connection:
            mappings = connection.execute(
                """
                SELECT event_type, google_event_id
                FROM public.google_calendar_events
                WHERE user_id = %s
                  AND application_id = %s
                """,
                (user_id, application_id),
            ).fetchall()

    except Exception:
        return {
            "status": "failed",
            "message": "Unable to retrieve application Calendar events.",
        }

    if not mappings:
        return {
            "status": "skipped",
            "message": "No Calendar events exist for this application.",
        }

    try:
        access_token = refresh_google_access_token(user_id)

    except HTTPException as error:
        with get_db_connection() as connection:
            connection.execute(
                """
                UPDATE public.google_calendar_events
                SET
                    sync_status = 'delete_pending',
                    last_error = %s,
                    updated_at = NOW()
                WHERE user_id = %s
                  AND application_id = %s
                """,
                (
                    str(error.detail)[:1000],
                    user_id,
                    application_id,
                ),
            )

        return {
            "status": "delete_pending",
            "message": str(error.detail),
        }

    results = []

    for event_type, google_event_id in mappings:
        success = _delete_one_event(
            user_id,
            application_id,
            event_type,
            access_token,
        )

        results.append(success)

    if all(results):
        return {
            "status": "deleted",
            "message": "Application Calendar events deleted.",
        }

    return {
        "status": "delete_pending",
        "message": "Some Calendar events could not be deleted.",
    }
