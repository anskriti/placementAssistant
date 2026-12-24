from typing import Literal

from pydantic import BaseModel, Field


SkillPriority = Literal["high", "medium", "low"]
TaskType = Literal["study", "practice", "project", "review"]


class LearningResource(BaseModel):
    title: str
    provider: str
    format: str
    duration: str
    search_query: str


class SkillGap(BaseModel):
    name: str
    domain: str
    priority: SkillPriority
    current_level: str
    target_level: str
    reason: str
    estimated_hours: int = Field(ge=1, le=200)
    exercise: str
    resources: list[LearningResource] = Field(default_factory=list)


class WeeklyPlanTask(BaseModel):
    id: str
    title: str
    type: TaskType
    estimated_time: str
    notes: str
    skill_tag: str


class WeeklyPlan(BaseModel):
    week: int = Field(ge=1, le=24)
    week_title: str
    tasks: list[WeeklyPlanTask] = Field(default_factory=list)


class MiniProject(BaseModel):
    title: str
    description: str
    difficulty: str
    duration: str
    skills_covered: list[str] = Field(default_factory=list)
    outcome: str


class SkillPlannerAIResponse(BaseModel):
    target_role: str
    overall_summary: str
    candidate_strengths: list[str] = Field(default_factory=list)
    skill_gaps: list[SkillGap] = Field(default_factory=list)
    weekly_plan: list[WeeklyPlan] = Field(default_factory=list)
    mini_projects: list[MiniProject] = Field(default_factory=list)
    estimated_total_hours: int = Field(ge=0)
    recommended_duration_weeks: int = Field(ge=1, le=24)


class SkillPlannerResponse(SkillPlannerAIResponse):
    input_method: Literal["resume", "manual", "both"]
    resume_filename: str | None = None
    detected_skills: list[str] = Field(default_factory=list)