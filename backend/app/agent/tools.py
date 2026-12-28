
from uuid import UUID

from fastapi.encoders import jsonable_encoder

from app.schemas.mock_interview import MockInterviewRequest
from app.services.skill_planner_service import generate_skill_plan
from app.services.mock_interview_service import generate_interview_questions
from app.services.application_service import list_applications


def run_skill_planner(tool_input: dict) -> dict:
    """
    Execute the existing Skill Planner service.

    The agent supplies the target role and available candidate
    information. The existing service generates the learning plan.
    """

    result = generate_skill_plan(
        job_title=tool_input["job_title"],
        job_description=tool_input.get("job_description"),
        candidate_skills=tool_input.get("candidate_skills", []),
        experience_level=tool_input.get("experience_level", "beginner"),
        candidate_background=tool_input.get("candidate_background"),
    )

    return result.model_dump(mode="json")


def run_mock_interview(tool_input: dict) -> dict:
    """
    Generate interview questions using the existing
    Mock Interview service.
    """

    request = MockInterviewRequest(
        job_title=tool_input["job_title"],
        company_name=tool_input.get("company_name"),
        job_description=tool_input.get("job_description"),
        resume_text=tool_input.get("resume_text"),
        interview_type=tool_input.get("interview_type", "mixed"),
        difficulty=tool_input.get("difficulty", "intermediate"),
        question_count=tool_input.get("question_count", 10),
    )

    result = generate_interview_questions(request)

    return result.model_dump(mode="json")


def run_application_query(user_id: str) -> dict:
    """
    Retrieve only the authenticated user's applications.

    This is intentionally read-only. The Career Agent cannot
    create, update or delete applications through this function.
    """

    authenticated_user_id = UUID(user_id)

    applications = list_applications(authenticated_user_id)

    return {
        "applications": jsonable_encoder(applications),
        "total": len(applications),
    }
