
import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

from app.schemas.resume import (
    ResumeStructuredData,
    EducationEntry,
    ExperienceEntry,
    ProjectEntry,
    CertificationEntry,
)


# Load environment variables from backend/.env
BACKEND_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BACKEND_DIR / ".env")


MODEL_NAME = "gemini-3.1-flash-lite"


class PersonalDetail(BaseModel):
    key: str
    value: str


class GeminiResumeResponse(BaseModel):
    """Structured response schema for Gemini resume extraction."""

    professional_summary: str | None = None

    education: list[EducationEntry] = Field(default_factory=list)

    work_experience: list[ExperienceEntry] = Field(default_factory=list)

    projects: list[ProjectEntry] = Field(default_factory=list)

    technical_skills: list[str] = Field(default_factory=list)

    certifications: list[CertificationEntry] = Field(default_factory=list)

    achievements: list[str] = Field(default_factory=list)

    extracurricular: list[str] = Field(default_factory=list)

    personal_details: list[PersonalDetail] = Field(default_factory=list)


def get_gemini_client(timeout_ms: int = 30000):
    """Create a Gemini client with a configurable request timeout."""

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is missing. "
            "Add it to the backend .env file."
        )

    return genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(timeout=timeout_ms)
    )


def extract_resume_with_ai(resume_text: str) -> ResumeStructuredData:
    """Extract structured resume information using Gemini."""

    if not resume_text or not resume_text.strip():
        raise ValueError("Resume text cannot be empty.")

    client = get_gemini_client()

    prompt = f"""
You are an expert resume information extraction system
for KARMAKHETRA, an AI-powered career and placement assistant.

Extract structured information from the resume below.

STRICT ACCURACY RULES:

1. Extract only information explicitly supported by the resume.
2. Never invent companies, job titles, dates, skills,
   qualifications, achievements, or responsibilities.
3. Never convert an ongoing qualification into a completed one.
4. Preserve qualification status:
   - "Pursuing", "Currently enrolled", and "Ph.D. Scholar"
     indicate ongoing education.
   - "Completed", "Graduated", or an explicitly awarded
     qualification indicate completed education.
   - If the status is unclear, preserve the original wording.
5. Do not assume a degree is completed merely because
   an expected graduation year has passed.
6. Keep education, employment, teaching, and research
   experience separate where possible.
7. Do not describe academic research as industry employment.
8. Do not mistake certificate titles for job titles.
9. Do not merge separate projects.
10. Extract technical skills only when supported by the resume.
11. Do not infer proficiency from a skill being mentioned once.
12. Preserve the original meaning of the candidate's statements.
13. Use null for missing individual values.
14. Use empty lists when a section has no information.
15. Put personal information into key-value pairs.
16. Do not include explanations outside the requested JSON.

RESUME TEXT:

{resume_text}
"""

    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=GeminiResumeResponse,
                temperature=0.1,
            ),
        )

        if not response.text:
            raise RuntimeError("Gemini returned an empty response.")

        ai_data = GeminiResumeResponse.model_validate_json(
            response.text
        )

        personal_details = {
            item.key: item.value
            for item in ai_data.personal_details
        }

        result = ai_data.model_dump(
            exclude={"personal_details"}
        )

        result["personal_details"] = personal_details

        return ResumeStructuredData.model_validate(result)

    except Exception as error:
        raise RuntimeError(
            f"Gemini resume extraction failed: {error}"
        ) from error
