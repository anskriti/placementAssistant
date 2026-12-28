
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.health import router as health_router
from app.api.routes.resume import router as resume_router
from app.api.routes.mock_interview import router as mock_interview_router
from app.api.routes.skill_planner import router as skill_planner_router
from app.api.routes.applications import router as applications_router
from app.api.routes.calendar import router as calendar_router
from app.api.routes.agent import router as agent_router



BACKEND_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BACKEND_DIR / ".env")

frontend_url = os.getenv("FRONTEND_URL", "").strip().rstrip("/")

allowed_origins = ["http://localhost:3000"]

if frontend_url and frontend_url not in allowed_origins:
    allowed_origins.append(frontend_url)


app = FastAPI(
    title="KARMAKHETRA API",
    description="AI-Powered Career and Placement Assistant",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(health_router, prefix="/api/v1", tags=["Health"])
app.include_router(resume_router, prefix="/api/v1/resume", tags=["Resume"])
app.include_router(mock_interview_router, prefix="/api/v1/mock-interview", tags=["Mock Interview"])
app.include_router(skill_planner_router, prefix="/api/v1/skill-planner", tags=["Skill Planner"])
app.include_router(applications_router, prefix="/api/v1/applications", tags=["Application Tracker"])
app.include_router(calendar_router, prefix="/api/v1/calendar", tags=["Google Calendar"])
app.include_router(agent_router, prefix="/api/v1/agent", tags=["Career Agent"])


@app.get("/")
async def root():
    return {
        "application": "KARMAKHETRA",
        "message": "Welcome to KARMAKHETRA API",
        "documentation": "/docs"
    }
