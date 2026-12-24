
import hashlib
import os
import secrets
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlencode
from uuid import UUID

import httpx
from cryptography.fernet import Fernet, InvalidToken
from dotenv import load_dotenv
from fastapi import HTTPException

from app.core.database import get_db_connection


BACKEND_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BACKEND_DIR / ".env")


GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")
GOOGLE_REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI")
GOOGLE_TOKEN_ENCRYPTION_KEY = os.getenv("GOOGLE_TOKEN_ENCRYPTION_KEY")

GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v2/userinfo"

GOOGLE_CALENDAR_SCOPE = "https://www.googleapis.com/auth/calendar.events"

GOOGLE_SCOPES = [
    "openid",
    "email",
    "profile",
    GOOGLE_CALENDAR_SCOPE,
]

STATE_EXPIRY_MINUTES = 10


def get_fernet():
    if not GOOGLE_TOKEN_ENCRYPTION_KEY:
        raise HTTPException(
            status_code=500,
            detail="Google Calendar encryption is not configured.",
        )

    try:
        return Fernet(GOOGLE_TOKEN_ENCRYPTION_KEY.encode())
    except (ValueError, TypeError):
        raise HTTPException(
            status_code=500,
            detail="Google Calendar encryption key is invalid.",
        )


def get_google_configuration():
    if not all(
        [
            GOOGLE_CLIENT_ID,
            GOOGLE_CLIENT_SECRET,
            GOOGLE_REDIRECT_URI,
        ]
    ):
        raise HTTPException(
            status_code=500,
            detail="Google Calendar OAuth is not configured.",
        )


def create_authorization_url(user_id: UUID) -> str:
    """
    Generate a Google OAuth URL and save a one-time,
    hashed authorization state associated with the user.
    """

    get_google_configuration()

    state = secrets.token_urlsafe(32)
    state_hash = hashlib.sha256(state.encode()).hexdigest()

    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=STATE_EXPIRY_MINUTES
    )

    try:
        with get_db_connection() as connection:
            connection.execute(
                """
                DELETE FROM public.google_calendar_oauth_states
                WHERE expires_at <= NOW()
                """
            )

            connection.execute(
                """
                INSERT INTO public.google_calendar_oauth_states
                    (state_hash, user_id, expires_at)
                VALUES (%s, %s, %s)
                """,
                (state_hash, user_id, expires_at),
            )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to start Google Calendar authorization.",
        )

    parameters = {
        "client_id": GOOGLE_CLIENT_ID,
        "redirect_uri": GOOGLE_REDIRECT_URI,
        "response_type": "code",
        "scope": " ".join(GOOGLE_SCOPES),
        "access_type": "offline",
        "include_granted_scopes": "true",
        "prompt": "consent",
        "state": state,
    }

    return f"{GOOGLE_AUTH_URL}?{urlencode(parameters)}"


def consume_oauth_state(state: str) -> UUID:
    """
    Validate and atomically consume a one-time OAuth state.
    A state cannot be reused after successful consumption.
    """

    if not state:
        raise HTTPException(
            status_code=400,
            detail="Missing OAuth state.",
        )

    state_hash = hashlib.sha256(state.encode()).hexdigest()

    try:
        with get_db_connection() as connection:
            result = connection.execute(
                """
                DELETE FROM public.google_calendar_oauth_states
                WHERE state_hash = %s
                  AND expires_at > NOW()
                RETURNING user_id
                """,
                (state_hash,),
            ).fetchone()

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to validate Google authorization.",
        )

    if not result:
        raise HTTPException(
            status_code=400,
            detail="Invalid, expired, or already-used OAuth state. Please try again.",
        )

    return result[0]


def complete_google_oauth(code: str, state: str) -> dict:
    """
    Exchange the Google authorization code, identify the
    Google account, encrypt its refresh token and save it.
    """

    get_google_configuration()

    if not code:
        raise HTTPException(
            status_code=400,
            detail="Google authorization code is missing.",
        )

    user_id = consume_oauth_state(state)

    try:
        with httpx.Client(timeout=20.0) as client:

            token_response = client.post(
                GOOGLE_TOKEN_URL,
                data={
                    "code": code,
                    "client_id": GOOGLE_CLIENT_ID,
                    "client_secret": GOOGLE_CLIENT_SECRET,
                    "redirect_uri": GOOGLE_REDIRECT_URI,
                    "grant_type": "authorization_code",
                },
            )

            token_response.raise_for_status()
            tokens = token_response.json()

            access_token = tokens.get("access_token")

            if not access_token:
                raise HTTPException(
                    status_code=502,
                    detail="Google did not provide an access token.",
                )

            user_response = client.get(
                GOOGLE_USERINFO_URL,
                headers={
                    "Authorization": f"Bearer {access_token}",
                },
            )

            user_response.raise_for_status()
            google_user = user_response.json()

    except HTTPException:
        raise

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Google services are temporarily unavailable.",
        )

    except httpx.HTTPStatusError:
        raise HTTPException(
            status_code=502,
            detail="Google authorization failed. Please reconnect your account.",
        )

    google_email = google_user.get("email")

    if not google_email or not google_user.get("verified_email", False):
        raise HTTPException(
            status_code=400,
            detail="Unable to verify your Google account email.",
        )

    refresh_token = tokens.get("refresh_token")

    if not refresh_token:
        try:
            with get_db_connection() as connection:
                existing = connection.execute(
                    """
                    SELECT refresh_token_encrypted
                    FROM public.google_calendar_connections
                    WHERE user_id = %s
                    """,
                    (user_id,),
                ).fetchone()

            if existing:
                encrypted_refresh_token = existing[0]
            else:
                raise HTTPException(
                    status_code=400,
                    detail="Google did not provide a refresh token. Please reconnect and grant offline access.",
                )

        except HTTPException:
            raise

        except Exception:
            raise HTTPException(
                status_code=500,
                detail="Unable to retrieve the existing Google connection.",
            )

    else:
        encrypted_refresh_token = get_fernet().encrypt(
            refresh_token.encode()
        ).decode()

    granted_scopes = tokens.get("scope", "")

    scopes = (
        granted_scopes.split()
        if granted_scopes
        else GOOGLE_SCOPES
    )

    try:
        with get_db_connection() as connection:
            connection.execute(
                """
                INSERT INTO public.google_calendar_connections (
                    user_id,
                    google_email,
                    refresh_token_encrypted,
                    scopes,
                    connected_at,
                    updated_at
                )
                VALUES (%s, %s, %s, %s, NOW(), NOW())

                ON CONFLICT (user_id)
                DO UPDATE SET
                    google_email = EXCLUDED.google_email,
                    refresh_token_encrypted =
                        EXCLUDED.refresh_token_encrypted,
                    scopes = EXCLUDED.scopes,
                    updated_at = NOW()
                """,
                (
                    user_id,
                    google_email,
                    encrypted_refresh_token,
                    scopes,
                ),
            )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to save your Google Calendar connection.",
        )

    return {
        "user_id": str(user_id),
        "google_email": google_email,
        "connected": True,
    }


def refresh_google_access_token(user_id: UUID) -> str:
    """
    Retrieve the user's encrypted Google refresh token,
    decrypt it and exchange it for a fresh access token.
    """

    get_google_configuration()

    try:
        with get_db_connection() as connection:
            result = connection.execute(
                """
                SELECT refresh_token_encrypted, scopes
                FROM public.google_calendar_connections
                WHERE user_id = %s
                """,
                (user_id,),
            ).fetchone()

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve your Google Calendar connection.",
        )

    if not result:
        raise HTTPException(
            status_code=409,
            detail="Google Calendar is not connected. Please connect your account in Settings.",
        )

    encrypted_refresh_token, scopes = result

    if GOOGLE_CALENDAR_SCOPE not in (scopes or []):
        raise HTTPException(
            status_code=403,
            detail="Your Google connection does not have Calendar event permission. Please reconnect Google Calendar.",
        )

    try:
        refresh_token = get_fernet().decrypt(
            encrypted_refresh_token.encode()
        ).decode()

    except (InvalidToken, ValueError, TypeError, AttributeError):
        raise HTTPException(
            status_code=500,
            detail="Unable to securely read your Google Calendar connection. Please reconnect your account.",
        )

    try:
        response = httpx.post(
            GOOGLE_TOKEN_URL,
            data={
                "client_id": GOOGLE_CLIENT_ID,
                "client_secret": GOOGLE_CLIENT_SECRET,
                "refresh_token": refresh_token,
                "grant_type": "refresh_token",
            },
            timeout=20.0,
        )

        response.raise_for_status()
        tokens = response.json()

        access_token = tokens.get("access_token")

        if not access_token:
            raise HTTPException(
                status_code=502,
                detail="Google did not provide a refreshed access token.",
            )

        return access_token

    except HTTPException:
        raise

    except httpx.HTTPStatusError as error:
        try:
            google_error = error.response.json().get("error")
        except (ValueError, AttributeError):
            google_error = None

        if google_error == "invalid_grant":
            raise HTTPException(
                status_code=401,
                detail="Your Google authorization has expired or been revoked. Please reconnect Google Calendar in Settings.",
            )

        raise HTTPException(
            status_code=502,
            detail="Google could not refresh your Calendar authorization.",
        )

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Google services are temporarily unavailable. Please try again later.",
        )
