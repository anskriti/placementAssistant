
from app.schemas.resume import ResumeStructuredData

from app.services.skill_extractor import extract_technical_skills
from app.services.education_extractor import extract_education
from app.services.project_extractor import extract_projects
from app.services.experience_extractor import extract_experience


def structure_resume(sections: dict) -> ResumeStructuredData:
    """
    Convert detected resume sections into structured data.

    Currently implemented:
    - Education extraction
    - Technical skill extraction
    - Project extraction
    - Work experience extraction
    """

    skills_text = sections.get("skills", "")
    technical_skills = extract_technical_skills(skills_text)

    education_text = sections.get("education", "")
    education = extract_education(education_text)

    projects_text = sections.get("projects", "")
    projects = extract_projects(projects_text)

    experience_text = sections.get("work_experience", "")
    work_experience = extract_experience(experience_text)

    return ResumeStructuredData(
        education=education,
        technical_skills=technical_skills,
        projects=projects,
        work_experience=work_experience,
    )
