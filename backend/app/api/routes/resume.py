
from fastapi import APIRouter, UploadFile, File, HTTPException, Form , Depends
from app.core.auth import get_current_user
from pydantic import BaseModel

from app.services.resume_parser import extract_resume_text
from app.services.resume_section_detector import detect_resume_sections
from app.services.resume_structurer import structure_resume
from app.services.gemini_service import extract_resume_with_ai

from app.schemas.resume import ResumeStructuredData

from app.schemas.job_description import (
    JobDescriptionInput,
    JobDescriptionStructuredData,
)

from app.schemas.match_result import ResumeMatchResult

from app.services.job_description_service import extract_job_requirements
from app.services.job_matching_service import match_resume_to_job


router = APIRouter(
    dependencies=[Depends(get_current_user)]
)

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB

ALLOWED_EXTENSIONS = {".pdf", ".docx"}


class ResumeUploadResponse(BaseModel):
    filename: str
    file_type: str
    file_size: int
    word_count: int
    extracted_text: str
    structured_data: ResumeStructuredData
    detected_sections: list[str]
    message: str


class ResumeMatchResponse(BaseModel):
    filename: str
    file_type: str
    job_description: JobDescriptionStructuredData
    match_result: ResumeMatchResult
    message: str


@router.post("/upload", response_model=ResumeUploadResponse)
async def upload_resume(file: UploadFile = File(...)):

    # Validate filename.
    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Filename is missing."
        )

    filename = file.filename.strip()
    extension = "." + filename.rsplit(".", 1)[-1].lower()

    # Validate file extension.
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are supported."
        )

    # Read uploaded file.
    file_content = await file.read()

    # Validate file size.
    if not file_content:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty."
        )

    if len(file_content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size exceeds the 5 MB limit."
        )

    try:
        # Extract resume text.
        extracted_text = extract_resume_text(
            filename,
            file_content
        )

        if not extracted_text or not extracted_text.strip():
            raise HTTPException(
                status_code=422,
                detail="No readable text was found in this resume."
            )

        # Detect resume sections.
        section_result = detect_resume_sections(extracted_text)

        # First, try AI-powered resume understanding.
        try:
            structured_data = extract_resume_with_ai(extracted_text)

            message = (
                "Resume uploaded and analyzed successfully using Gemini AI."
            )

        except Exception:
            # Use the existing rule-based structurer if AI fails.
            structured_data = structure_resume(
                section_result["sections"]
            )

            message = (
                "Resume uploaded successfully. "
                "AI analysis was unavailable, so rule-based extraction was used."
            )

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=400,
            detail=(
                "Unable to process this resume. "
                "Please upload a valid PDF or DOCX file."
            )
        )

    word_count = len(extracted_text.split())

    return ResumeUploadResponse(
        filename=filename,
        file_type=extension.replace(".", "").upper(),
        file_size=len(file_content),
        word_count=word_count,
        extracted_text=extracted_text,
        structured_data=structured_data,
        detected_sections=section_result["detected_sections"],
        message=message
    )


@router.post("/match", response_model=ResumeMatchResponse)
async def match_resume(
    file: UploadFile = File(...),
    job_title: str = Form(...),
    company_name: str | None = Form(None),
    job_description: str = Form(...)
):

    # Validate filename.
    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Filename is missing."
        )

    filename = file.filename.strip()
    extension = "." + filename.rsplit(".", 1)[-1].lower()

    # Validate file extension.
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are supported."
        )

    # Read uploaded resume.
    file_content = await file.read()

    if not file_content:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty."
        )

    if len(file_content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size exceeds the 5 MB limit."
        )

    if not job_title.strip():
        raise HTTPException(
            status_code=422,
            detail="Job title cannot be empty."
        )

    if not job_description.strip():
        raise HTTPException(
            status_code=422,
            detail="Job description cannot be empty."
        )

    # Extract resume text.
    try:
        extracted_text = extract_resume_text(
            filename,
            file_content
        )

        if not extracted_text or not extracted_text.strip():
            raise HTTPException(
                status_code=422,
                detail="No readable text was found in this resume."
            )

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Unable to read the uploaded resume."
        )

    try:
        # Step 1: Structure the candidate's resume using Gemini.
        structured_resume = extract_resume_with_ai(
            extracted_text
        )

        # Step 2: Prepare job description input.
        job_input = JobDescriptionInput(
            job_title=job_title.strip(),
            company_name=company_name.strip() if company_name else None,
            description=job_description.strip()
        )

        # Step 3: Extract structured job requirements.
        structured_job = extract_job_requirements(
            job_input
        )

        if not structured_job.requirements:
            raise HTTPException(
                status_code=422,
                detail=(
                    "No job requirements could be extracted. "
                    "Please provide a more detailed job description."
                )
            )

        # Step 4: Match resume against job requirements.
        match_result = match_resume_to_job(
            structured_resume,
            structured_job
        )

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=502,
            detail=(
                "AI matching could not be completed. "
                "Please try again."
            )
        )

    return ResumeMatchResponse(
        filename=filename,
        file_type=extension.replace(".", "").upper(),
        job_description=structured_job,
        match_result=match_result,
        message="Resume and job description matched successfully."
    )
