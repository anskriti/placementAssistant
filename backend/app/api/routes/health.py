
from fastapi import APIRouter
from pydantic import BaseModel


router = APIRouter()


class HealthResponse(BaseModel):
    status: str
    application: str
    version: str
    message: str


@router.get("/health", response_model=HealthResponse)
async def health_check():
    """
    Check whether the KARMAKHETRA backend is running.
    """
    return HealthResponse(
        status="healthy",
        application="KARMAKHETRA",
        version="1.0.0",
        message="KARMAKHETRA backend is running successfully."
    )
