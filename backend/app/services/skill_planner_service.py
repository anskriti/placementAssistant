
import time

from google.genai import types

from app.schemas.skill_planner import SkillPlannerAIResponse
from app.services.gemini_service import (
    get_gemini_client,
    MODEL_NAME,
)


def generate_skill_plan(
    job_title: str,
    job_description: str | None,
    candidate_skills: list[str],
    experience_level: str,
    candidate_background: str | None = None,
) -> SkillPlannerAIResponse:

    if not job_title or not job_title.strip():
        raise ValueError("Target job title cannot be empty.")

    if not candidate_skills and not candidate_background:
        raise ValueError(
            "Candidate skills or background information is required."
        )

    skills_text = (
        ", ".join(candidate_skills)
        if candidate_skills
        else "No specific skills were provided."
    )

    job_description_text = (
        job_description.strip()
        if job_description and job_description.strip()
        else (
            "No specific job description was provided. "
            "Use reasonable, commonly expected requirements "
            "for this job role."
        )
    )

    background_text = (
        candidate_background.strip()
        if candidate_background and candidate_background.strip()
        else "No additional candidate background was provided."
    )

    prompt = f"""
You are KARMAKHETRA's Smart Skill Planner.

Analyse the candidate's current skills against the target job
and create a practical, personalised learning roadmap.

TARGET JOB:
{job_title}

JOB DESCRIPTION:
{job_description_text}

CANDIDATE EXPERIENCE LEVEL:
{experience_level}

CANDIDATE'S IDENTIFIED SKILLS:
{skills_text}

ADDITIONAL CANDIDATE BACKGROUND:
{background_text}

IMPORTANT INSTRUCTIONS:

1. Support all professional sectors.
2. Tailor the analysis to the actual target job.
3. Identify relevant skills and genuine skill gaps.
4. Do not invent candidate qualifications or experience.
5. Distinguish demonstrated skills from unclear proficiency.
6. Prioritise gaps as High, Medium or Low.
7. Create achievable and progressive weekly learning plans.
8. Include actionable tasks with realistic estimated hours.
9. Include relevant learning resources and useful search queries.
10. Include practical assignments appropriate to the profession.
11. Avoid unnecessary advanced skills.
12. Do not promise employment or placement.
13. Generate approximately 2 to 4 weeks of tasks when appropriate.
14. Ensure estimated hours are consistent with weekly tasks.

Return only data matching the requested structured response.
"""

    client = get_gemini_client(timeout_ms=30000)
    max_attempts = 3

    for attempt in range(1, max_attempts + 1):
        try:
            response = client.models.generate_content(
                model=MODEL_NAME,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=SkillPlannerAIResponse,
                    temperature=0.3,
                ),
            )

            if not response.text:
                raise RuntimeError(
                    "Gemini returned an empty skill plan."
                )

            return SkillPlannerAIResponse.model_validate_json(
                response.text
            )

        except Exception as error:
            error_text = str(error).upper()

            transient_errors = (
                "503",
                "UNAVAILABLE",
                "429",
                "RESOURCE_EXHAUSTED",
                "500",
                "INTERNAL",
                "502",
                "504",
                "DEADLINE_EXCEEDED",
            )

            is_transient = any(
                marker in error_text
                for marker in transient_errors
            )

            if not is_transient or attempt == max_attempts:
                raise RuntimeError(
                    f"Skill plan generation failed: {error}"
                ) from error

            delay = 2 ** attempt

            print(
                f"Gemini temporarily unavailable. "
                f"Retrying Skill Planner "
                f"({attempt + 1}/{max_attempts}) "
                f"in {delay} seconds."
            )

            time.sleep(delay)
