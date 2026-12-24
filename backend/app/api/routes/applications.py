
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.auth import get_current_user
from app.schemas.applications import (
    ApplicationPayload,
    ApplicationUpdatePayload,
    JobApplicationResponse,
)
from app.services.application_service import (
    list_applications,
    create_application,
    update_application,
    delete_application,
)
from app.services.google_calendar_event_service import (
    sync_application_calendar_events,
    delete_application_calendar_events,
)

router = APIRouter()


@router.get("", response_model=list[JobApplicationResponse])
def get_applications(
    current_user: dict = Depends(get_current_user),
):
    user_id = UUID(current_user["id"])
    return list_applications(user_id)


@router.post(
    "",
    response_model=JobApplicationResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_application(
    payload: ApplicationPayload,
    current_user: dict = Depends(get_current_user),
):
    user_id = UUID(current_user["id"])

    application = create_application(payload, user_id)

    # Calendar synchronization is optional.
    # A Calendar failure must not interrupt application creation.
    reminder_preferences = (
        (current_user.get("user_metadata") or {}).get("reminder_preferences")
    )

    try:
        sync_application_calendar_events(
            application,
            user_id,
            reminder_preferences=reminder_preferences,
        )
    except Exception:
        pass

    return application


@router.patch("/{application_id}", response_model=JobApplicationResponse)
def edit_application(
    application_id: UUID,
    payload: ApplicationUpdatePayload,
    current_user: dict = Depends(get_current_user),
):
    user_id = UUID(current_user["id"])

    updates = payload.model_dump(exclude_unset=True)

    if not updates:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="At least one field must be provided for an update.",
        )

    required_fields = {
        "company",
        "role",
        "location",
        "workMode",
        "source",
        "appliedDate",
        "deadline",
        "status",
        "notes",
    }

    null_fields = [
        field
        for field, value in updates.items()
        if field in required_fields and value is None
    ]

    if null_fields:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"These fields cannot be null: {', '.join(null_fields)}",
        )

    application = update_application(
        application_id,
        user_id,
        updates,
    )

    if application is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found.",
        )

    # Update the existing Calendar events after the database update.
    reminder_preferences = (
        (current_user.get("user_metadata") or {}).get("reminder_preferences")
    )

    try:
        sync_application_calendar_events(
            application,
            user_id,
            reminder_preferences=reminder_preferences,
        )
    except Exception:
        pass

    return application


@router.delete("/{application_id}")
def remove_application(
    application_id: UUID,
    current_user: dict = Depends(get_current_user),
):
    user_id = UUID(current_user["id"])

    # Try to remove Calendar events before deleting the application.
    # If Google Calendar is unavailable, preserve the application
    # deletion operation and leave any failed event mapping for retry.
    try:
        delete_application_calendar_events(
            application_id,
            user_id,
        )
    except Exception:
        pass

    deleted = delete_application(application_id, user_id)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found.",
        )

    return {"deleted": True}
