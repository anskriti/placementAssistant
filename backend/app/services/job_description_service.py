
from app.services.gemini_service import (
    get_gemini_client,
    MODEL_NAME,
)

from app.schemas.job_description import (
    JobDescriptionInput,
    JobDescriptionStructuredData,
)


def extract_job_requirements(
    job: JobDescriptionInput,
) -> JobDescriptionStructuredData:
    """
    Extract structured job requirements using Gemini AI.
    """

    if not job.description or not job.description.strip():
        raise ValueError("Job description cannot be empty.")

    client = get_gemini_client()

    prompt = f"""
You are an expert job description analysis system
for KARMAKHETRA, an AI-powered career and placement assistant.

Analyze the following job description and extract its
important information into the requested JSON structure.

STRICT RULES:

1. Extract only requirements explicitly supported by
   the job description.
2. Identify technical skills, tools, programming
   languages, frameworks, and relevant domain knowledge.
3. Mark each requirement as either "required" or "preferred".
4. If importance is unclear, use "required" only when
   the job description clearly presents it as mandatory.
5. Do not invent qualifications, experience requirements,
   skills, or responsibilities.
6. Avoid duplicate requirements.
7. Keep skill names concise and specific.
8. Extract key job responsibilities separately.
9. Provide a concise summary of the role.
10. Do not include explanations outside the JSON response.

JOB TITLE:
{job.job_title}

COMPANY:
{job.company_name or "Not specified"}

JOB DESCRIPTION:
{job.description}
"""

    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config={
                "response_mime_type": "application/json",
                "response_schema": JobDescriptionStructuredData,
                "temperature": 0.1,
            },
        )

        if not response.text:
            raise RuntimeError("Gemini returned an empty response.")

        result = JobDescriptionStructuredData.model_validate_json(
            response.text
        )

        # Keep the original job title and company name.
        result.job_title = job.job_title
        result.company_name = job.company_name

        return result

    except Exception as error:
        raise RuntimeError(
            f"Job description extraction failed: {error}"
        ) from error
