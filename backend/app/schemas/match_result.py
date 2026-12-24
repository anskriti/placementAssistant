
from typing import Optional

from pydantic import BaseModel, Field


class SkillMatch(BaseModel):
    skill: str
    status: str  # Found, Partially Demonstrated, Not Found
    evidence: Optional[str] = None
    explanation: Optional[str] = None


class ResumeMatchResult(BaseModel):
    job_title: str
    company_name: Optional[str] = None
    match_score: float = Field(ge=0, le=100)
    matched_skills: list[SkillMatch] = Field(default_factory=list)
    partially_matched_skills: list[SkillMatch] = Field(default_factory=list)
    missing_skills: list[SkillMatch] = Field(default_factory=list)
    strengths: list[str] = Field(default_factory=list)
    improvement_suggestions: list[str] = Field(default_factory=list)
    overall_assessment: Optional[str] = None
