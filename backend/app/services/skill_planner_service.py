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
    """
    Generate a role-specific skill-gap analysis and learning roadmap.
    Supports candidates from different educational and professional
    backgrounds and job sectors.
    """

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

Your task is to analyse a candidate's current skills against
the requirements of their target job and create a practical,
personalised learning roadmap.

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

1. Support ALL professional sectors, including but not limited to:
   software, engineering, finance, accounting, education,
   healthcare, marketing, sales, HR, design, administration,
   operations, hospitality and customer service.

2. Tailor the analysis to the actual target job and its
   responsibilities. Do not assume every job is a software role.

3. Identify skills that are relevant to the target job.

4. Do not assume that a candidate is proficient in a skill
   merely because it appears in their resume or manual entry.

5. Distinguish between:
   - Skills demonstrated by the candidate.
   - Skills mentioned but with unclear proficiency.
   - Skills not demonstrated in the supplied information.

6. Never invent candidate qualifications, work experience,
   certifications or achievements.

7. Identify genuine skill gaps. Do not create artificial gaps
   just to fill the roadmap.

8. Prioritise gaps:
   - High: Essential for performing the target job.
   - Medium: Important for stronger job readiness.
   - Low: Helpful additional skills.

9. Make the weekly roadmap achievable and progressive.
   Start with foundational concepts where necessary and
   gradually move towards practical application.

10. Each weekly plan should contain actionable tasks.
    Tasks should have a clear title, task type, estimated time,
    notes and the skill they address.

11. Include relevant learning resources. Use real, recognisable
    providers where possible, such as official documentation,
    Microsoft Learn, Google Skillshop, freeCodeCamp,
    Coursera, Khan Academy or other suitable providers.
    Provide a useful search_query for finding each resource.
    Never invent a specific course URL.

12. Include practical mini-projects or assignments appropriate
    to the target profession. For roles where traditional
    software projects are unsuitable, use relevant case studies,
    reports, campaigns, lesson plans, portfolios or simulations.

13. Avoid unnecessary advanced skills that are not relevant
    to the target job.

14. Do not promise employment, placement or guaranteed
    interview success.

15. If the candidate already demonstrates most required skills,
    focus on refinement, practical application and interview
    preparation rather than inventing major gaps.

16. Keep the roadmap personalised, specific and realistic.
    Do not return generic advice such as "learn communication".

17. Generate approximately 2 to 4 weeks of learning tasks
    when appropriate. Extend the duration only when the
    candidate's actual gaps justify it.

18. All estimated hours must be realistic and consistent
    with the weekly tasks.

Return only data matching the requested structured response.
"""

    client = get_gemini_client(timeout_ms=90000)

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

        result = SkillPlannerAIResponse.model_validate_json(
            response.text
        )

        return result

    except Exception as error:
        raise RuntimeError(
            f"Skill plan generation failed: {error}"
        ) from error