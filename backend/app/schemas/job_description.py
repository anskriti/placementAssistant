
from typing import Optional

from pydantic import BaseModel, Field


class JobDescriptionInput(BaseModel):
    job_title: str
    company_name: Optional[str] = None
    description: str


class JobRequirement(BaseModel):
    skill: str
    importance: str = "required"


class JobDescriptionStructuredData(BaseModel):
    job_title: str
    company_name: Optional[str] = None
    summary: Optional[str] = None
    requirements: list[JobRequirement] = Field(default_factory=list)
    responsibilities: list[str] = Field(default_factory=list)
