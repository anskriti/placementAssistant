from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


ApplicationStatus = Literal[
    "interested",
    "applied",
    "assessment",
    "interview",
    "offered",
    "rejected",
]

WorkMode = Literal["On-site", "Hybrid", "Remote"]


class ApplicationPayload(BaseModel):
    company: str = Field(min_length=1, max_length=255)
    role: str = Field(min_length=1, max_length=255)
    location: str = Field(default="", max_length=255)
    workMode: WorkMode
    compensation: str | None = None
    source: str = ""
    appliedDate: date
    deadline: date
    interviewDate: date | None = None
    followUpDate: date | None = None
    status: ApplicationStatus
    notes: str = ""


class ApplicationUpdatePayload(BaseModel):
    model_config = ConfigDict(extra="forbid")

    company: str | None = Field(default=None, min_length=1, max_length=255)
    role: str | None = Field(default=None, min_length=1, max_length=255)
    location: str | None = Field(default=None, max_length=255)
    workMode: WorkMode | None = None
    compensation: str | None = None
    source: str | None = None
    appliedDate: date | None = None
    deadline: date | None = None
    interviewDate: date | None = None
    followUpDate: date | None = None
    status: ApplicationStatus | None = None
    notes: str | None = None


class ApplicationEventResponse(BaseModel):
    id: str
    date: datetime
    label: str
    status: ApplicationStatus


class JobApplicationResponse(BaseModel):
    id: str
    company: str
    role: str
    location: str
    workMode: WorkMode
    compensation: str | None = None
    source: str
    appliedDate: date
    deadline: date
    interviewDate: date | None = None
    followUpDate: date | None = None
    status: ApplicationStatus
    notes: str
    history: list[ApplicationEventResponse] = Field(default_factory=list)