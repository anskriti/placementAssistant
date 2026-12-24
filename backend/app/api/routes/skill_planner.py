from fastapi import (
    APIRouter,
    UploadFile,
    File,
    Form,
    HTTPException,
    Depends,
)
from app.core.auth import get_current_user

from app.schemas.skill_planner import SkillPlannerResponse

from app.services.resume_parser import extract_resume_text
from app.services.gemini_service import extract_resume_with_ai
from app.services.skill_extractor import extract_technical_skills
from app.services.skill_planner_service import generate_skill_plan


router = APIRouter(
    dependencies=[Depends(get_current_user)]
)

MAX_FILE_SIZE = 5 * 1024 * 1024
ALLOWED_EXTENSIONS = {".pdf", ".docx"}


def clean_manual_skills(skills_text: str | None) -> list[str]:
    """Convert comma-separated or newline-separated skills into a list."""

    if not skills_text:
        return []

    skills = []

    for item in skills_text.replace("\n", ",").split(","):
        skill = item.strip()

        if skill and skill.lower() not in {
            existing.lower() for existing in skills
        }:
            skills.append(skill)

    return skills


def merge_skills(*skill_lists: list[str]) -> list[str]:
    """Merge skill lists without case-insensitive duplicates."""

    merged = []
    seen = set()

    for skill_list in skill_lists:
        for skill in skill_list:
            cleaned = skill.strip()

            if not cleaned:
                continue

            key = cleaned.lower()

            if key not in seen:
                seen.add(key)
                merged.append(cleaned)

    return merged


@router.post("/analyze", response_model=SkillPlannerResponse)
async def analyze_skill_gaps(
    job_title: str = Form(...),
    job_description: str | None = Form(None),
    experience_level: str = Form("beginner"),
    manual_skills: str | None = Form(None),
    candidate_background: str | None = Form(None),
    file: UploadFile | None = File(None),
):
    """
    Analyse a candidate's skills and generate a personalised
    skill-gap analysis and weekly learning roadmap.

    Input methods:
    1. Resume upload.
    2. Manual skills entry.
    3. Resume upload combined with manual skills.
    """

    if not job_title.strip():
        raise HTTPException(
            status_code=422,
            detail="Target job title cannot be empty.",
        )

    if experience_level.lower() not in {
        "beginner",
        "intermediate",
        "advanced",
        "experienced",
    }:
        raise HTTPException(
            status_code=422,
            detail="Invalid experience level.",
        )

    manual_skill_list = clean_manual_skills(manual_skills)

    resume_filename = None
    resume_skills = []
    resume_background = ""

    if file is None and not manual_skill_list and not (
        candidate_background and candidate_background.strip()
    ):
        raise HTTPException(
            status_code=422,
            detail=(
                "Please upload a resume or provide your skills "
                "or background information."
            ),
        )

    # Process resume if supplied.
    if file is not None:

        if not file.filename:
            raise HTTPException(
                status_code=400,
                detail="Resume filename is missing.",
            )

        resume_filename = file.filename.strip()
        extension = "." + resume_filename.rsplit(".", 1)[-1].lower()

        if extension not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail="Only PDF and DOCX resumes are supported.",
            )

        file_content = await file.read()

        if not file_content:
            raise HTTPException(
                status_code=400,
                detail="The uploaded resume is empty.",
            )

        if len(file_content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Resume file size exceeds the 5 MB limit.",
            )

        try:
            extracted_text = extract_resume_text(
                resume_filename,
                file_content,
            )

            if not extracted_text.strip():
                raise HTTPException(
                    status_code=422,
                    detail="No readable text was found in this resume.",
                )

            structured_resume = extract_resume_with_ai(
                extracted_text
            )

            resume_skills = structured_resume.technical_skills

            # Also use the existing rule-based extractor.
            recognized_skills = extract_technical_skills(
                extracted_text
            )

            resume_skills = merge_skills(
                resume_skills,
                recognized_skills,
            )

            resume_background = extracted_text

        except HTTPException:
            raise

        except Exception as error:
            print(
                "\n--- SKILL PLANNER RESUME EXTRACTION ERROR ---"
            )
            print(error)
            print("---------------------------------------------\n")

            raise HTTPException(
                status_code=502,
                detail=(
                    "Unable to analyse the uploaded resume. "
                    "Please try again or enter your skills manually."
                ),
            )

    # Combine skills from both input methods.
    combined_skills = merge_skills(
        resume_skills,
        manual_skill_list,
    )

    if not combined_skills and not (
        candidate_background and candidate_background.strip()
    ):
        raise HTTPException(
            status_code=422,
            detail=(
                "No skills could be identified. "
                "Please enter your skills manually."
            ),
        )

    combined_background = "\n\n".join(
        part
        for part in [
            resume_background,
            candidate_background or "",
        ]
        if part.strip()
    )

    if file and manual_skill_list:
        input_method = "both"
    elif file:
        input_method = "resume"
    else:
        input_method = "manual"

    # Generate personalised skill plan.
    try:
        plan = generate_skill_plan(
            job_title=job_title.strip(),
            job_description=job_description,
            candidate_skills=combined_skills,
            experience_level=experience_level.lower(),
            candidate_background=combined_background or None,
        )

        return SkillPlannerResponse(
            **plan.model_dump(),
            input_method=input_method,
            resume_filename=resume_filename,
            detected_skills=combined_skills,
        )

    except Exception as error:
        print("\n--- SKILL PLANNER GENERATION ERROR ---")
        print(error)
        print("--------------------------------------\n")

        raise HTTPException(
            status_code=502,
            detail=(
                "Skill-gap analysis could not be completed. "
                "Please try again later."
            ),
        )