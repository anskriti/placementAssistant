
import traceback

from fastapi import APIRouter, File, Form, HTTPException, UploadFile , Depends
from app.core.auth import get_current_user
from app.schemas.mock_interview import (
    MockInterviewRequest,
    MockInterviewResponse,
    AnswerEvaluationRequest,
    AnswerEvaluation,
    InterviewEvaluationRequest,
    InterviewEvaluationResponse,
)

from app.services.mock_interview_service import (
    generate_interview_questions,
    evaluate_interview_answer,
    evaluate_interview_session,
)

from app.services.resume_parser import extract_resume_text


router = APIRouter(
    dependencies=[Depends(get_current_user)]
)


@router.post("/generate", response_model=MockInterviewResponse)
async def generate_questions(
    job_title: str = Form(...),
    company_name: str | None = Form(None),
    job_description: str | None = Form(None),
    interview_type: str = Form("mixed"),
    difficulty: str = Form("intermediate"),
    question_count: int = Form(10),
    resume_file: UploadFile | None = File(None),
):
    """Generate interview questions for a job opportunity."""

    resume_text = None

    if resume_file:
        filename = (resume_file.filename or "").lower()

        if not filename.endswith((".pdf", ".docx")):
            raise HTTPException(
                status_code=400,
                detail="Only PDF and DOCX resume files are supported.",
            )

        file_content = await resume_file.read()

        if len(file_content) > 5 * 1024 * 1024:
            raise HTTPException(
                status_code=400,
                detail="Resume file must not exceed 5 MB.",
            )

        try:
            resume_text = extract_resume_text(filename , file_content)
        except Exception as exc:
            raise HTTPException(
                status_code=400,
                detail=f"Could not read the resume: {str(exc)}",
            )

    try:
        request = MockInterviewRequest(
            job_title=job_title,
            company_name=company_name,
            job_description=job_description,
            resume_text=resume_text,
            interview_type=interview_type,
            difficulty=difficulty,
            question_count=question_count,
        )

        return generate_interview_questions(request)

    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    except Exception as exc:
        print("\n--- MOCK INTERVIEW GENERATION ERROR ---")
        traceback.print_exc()
        print("---------------------------------------\n")

        raise HTTPException(
            status_code=500,
            detail=f"Could not generate interview questions: {str(exc)}",
        )


@router.post("/evaluate-answer", response_model=AnswerEvaluation)
async def evaluate_answer(request: AnswerEvaluationRequest):
    """Evaluate an individual interview answer."""

    try:
        return evaluate_interview_answer(request)

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Could not evaluate the answer: {str(exc)}",
        )


@router.post(
    "/evaluate-session",
    response_model=InterviewEvaluationResponse,
)
async def evaluate_session(request: InterviewEvaluationRequest):
    """Generate the final interview performance report."""

    try:
        return evaluate_interview_session(request)

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Could not evaluate the interview: {str(exc)}",
        )
