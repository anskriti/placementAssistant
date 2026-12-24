
from typing import Literal

from pydantic import BaseModel, Field


InterviewType = Literal["technical", "hr", "project", "mixed"]

InterviewDifficulty = Literal[
    "foundational",
    "intermediate",
    "advanced"
]


class MockInterviewRequest(BaseModel):
    job_title: str = Field(min_length=2, max_length=150)

    company_name: str | None = None

    job_description: str | None = None

    resume_text: str | None = None

    interview_type: InterviewType = "mixed"

    difficulty: InterviewDifficulty = "intermediate"

    question_count: int = Field(default=10, ge=1, le=30)


class InterviewQuestion(BaseModel):
    id: str

    question: str

    category: str

    focus_area: str

    difficulty: InterviewDifficulty

    hint: str


class MockInterviewResponse(BaseModel):
    job_title: str

    company_name: str | None = None

    questions: list[InterviewQuestion]


class AnswerEvaluationRequest(BaseModel):
    job_title: str

    job_description: str | None = None

    question: str

    answer: str = Field(min_length=1)

    difficulty: InterviewDifficulty = "intermediate"


class AnswerEvaluation(BaseModel):
    overall_score: int = Field(ge=0, le=100)

    relevance: int = Field(ge=0, le=100)

    accuracy: int = Field(ge=0, le=100)

    clarity: int = Field(ge=0, le=100)

    strengths: list[str] = Field(default_factory=list)

    improvements: list[str] = Field(default_factory=list)

    suggested_answer_outline: str

    feedback: str


class InterviewAnswer(BaseModel):
    question_id: str

    question: str

    answer: str


class InterviewEvaluationRequest(BaseModel):
    job_title: str

    job_description: str | None = None

    answers: list[InterviewAnswer] = Field(min_length=1)


class InterviewEvaluationResponse(BaseModel):
    overall_score: int = Field(ge=0, le=100)

    average_relevance: int = Field(ge=0, le=100)

    average_accuracy: int = Field(ge=0, le=100)

    average_clarity: int = Field(ge=0, le=100)

    strengths: list[str] = Field(default_factory=list)

    improvement_areas: list[str] = Field(default_factory=list)

    recommendations: list[str] = Field(default_factory=list)

    overall_feedback: str
