
from uuid import UUID

from psycopg import sql
from psycopg.rows import dict_row

from app.core.database import get_db_connection


FIELD_MAP = {
    "company": "company",
    "role": "role",
    "location": "location",
    "workMode": "work_mode",
    "compensation": "compensation",
    "source": "source",
    "appliedDate": "applied_date",
    "deadline": "deadline",
    "interviewDate": "interview_date",
    "followUpDate": "follow_up_date",
    "status": "status",
    "notes": "notes",
}


APPLICATION_SELECT = """
    SELECT
        a.id::text AS id,
        a.company,
        a.role,
        a.location,
        a.work_mode AS "workMode",
        a.compensation,
        a.source,
        a.applied_date AS "appliedDate",
        a.deadline,
        a.interview_date AS "interviewDate",
        a.follow_up_date AS "followUpDate",
        a.status,
        a.notes,
        COALESCE(history.events, '[]'::json) AS history
    FROM job_applications a
    LEFT JOIN LATERAL (
        SELECT json_agg(
            json_build_object(
                'id', h.id::text,
                'date', h.date,
                'label', h.label,
                'status', h.status
            )
            ORDER BY h.date ASC
        ) AS events
        FROM application_status_history h
        WHERE h.application_id = a.id
    ) history ON TRUE
"""


def _get_application(cursor, application_id: UUID, user_id: UUID):
    cursor.execute(
        APPLICATION_SELECT + " WHERE a.id = %s AND a.user_id = %s",
        (application_id, user_id),
    )
    return cursor.fetchone()


def list_applications(user_id: UUID):
    with get_db_connection() as conn:
        with conn.cursor(row_factory=dict_row) as cursor:
            cursor.execute(
                APPLICATION_SELECT
                + " WHERE a.user_id = %s ORDER BY a.created_at DESC",
                (user_id,),
            )
            return cursor.fetchall()


def create_application(payload, user_id: UUID):
    data = payload.model_dump()

    with get_db_connection() as conn:
        with conn.cursor(row_factory=dict_row) as cursor:
            cursor.execute(
                """
                INSERT INTO job_applications (
                    user_id,
                    company,
                    role,
                    location,
                    work_mode,
                    compensation,
                    source,
                    applied_date,
                    deadline,
                    interview_date,
                    follow_up_date,
                    status,
                    notes
                )
                VALUES (
                    %(user_id)s,
                    %(company)s,
                    %(role)s,
                    %(location)s,
                    %(workMode)s,
                    %(compensation)s,
                    %(source)s,
                    %(appliedDate)s,
                    %(deadline)s,
                    %(interviewDate)s,
                    %(followUpDate)s,
                    %(status)s,
                    %(notes)s
                )
                RETURNING id
                """,
                {**data, "user_id": user_id},
            )

            application_id = cursor.fetchone()["id"]

            cursor.execute(
                """
                INSERT INTO application_status_history (
                    application_id,
                    date,
                    label,
                    status
                )
                VALUES (%s, NOW(), %s, %s)
                """,
                (
                    application_id,
                    "Application created",
                    data["status"],
                ),
            )

            return _get_application(cursor, application_id, user_id)


def update_application(
    application_id: UUID,
    user_id: UUID,
    updates: dict,
):
    valid_updates = {
        field: value
        for field, value in updates.items()
        if field in FIELD_MAP
    }

    if not valid_updates:
        return None

    with get_db_connection() as conn:
        with conn.cursor(row_factory=dict_row) as cursor:
            cursor.execute(
                """
                SELECT status
                FROM job_applications
                WHERE id = %s AND user_id = %s
                FOR UPDATE
                """,
                (application_id, user_id),
            )

            existing = cursor.fetchone()

            if existing is None:
                return None

            old_status = existing["status"]

            assignments = [
                sql.SQL("{} = %s").format(
                    sql.Identifier(FIELD_MAP[field])
                )
                for field in valid_updates
            ]

            query = sql.SQL(
                """
                UPDATE job_applications
                SET {}, updated_at = NOW()
                WHERE id = %s AND user_id = %s
                """
            ).format(sql.SQL(", ").join(assignments))

            values = list(valid_updates.values())
            values.extend([application_id, user_id])

            cursor.execute(query, values)

            new_status = valid_updates.get("status", old_status)

            if new_status != old_status:
                cursor.execute(
                    """
                    INSERT INTO application_status_history (
                        application_id,
                        date,
                        label,
                        status
                    )
                    VALUES (%s, NOW(), %s, %s)
                    """,
                    (
                        application_id,
                        f"Status changed to {new_status}",
                        new_status,
                    ),
                )

            return _get_application(cursor, application_id, user_id)


def delete_application(application_id: UUID, user_id: UUID):
    with get_db_connection() as conn:
        with conn.cursor() as cursor:
            cursor.execute(
                """
                SELECT id
                FROM job_applications
                WHERE id = %s AND user_id = %s
                FOR UPDATE
                """,
                (application_id, user_id),
            )

            if cursor.fetchone() is None:
                return False

            cursor.execute(
                """
                DELETE FROM application_status_history
                WHERE application_id = %s
                """,
                (application_id,),
            )

            cursor.execute(
                """
                DELETE FROM job_applications
                WHERE id = %s AND user_id = %s
                """,
                (application_id, user_id),
            )

            return cursor.rowcount > 0
