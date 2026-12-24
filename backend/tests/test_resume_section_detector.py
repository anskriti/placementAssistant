
from app.services.resume_section_detector import (
    detect_section_heading,
    detect_resume_sections,
)


def test_heading_detection():
    assert detect_section_heading("EDUCATION") == "education"

    assert (
        detect_section_heading("Professional Experience")
        == "work_experience"
    )

    assert detect_section_heading("Technical Skills") == "skills"


def test_alternative_heading_detection():
    assert detect_section_heading("Tools & Technologies") == "skills"
    assert detect_section_heading("Technical Proficiency") == "skills"
    assert detect_section_heading("Programming Languages") == "skills"
    assert detect_section_heading("Employment History") == "work_experience"
    assert detect_section_heading("Academic Background") == "education"
    assert detect_section_heading("Personal Projects") == "projects"


def test_heading_format_variations():
    assert detect_section_heading("1. EDUCATION:") == "education"
    assert detect_section_heading("TECHNICAL SKILLS:") == "skills"
    assert detect_section_heading("WORK EXPERIENCE -") == "work_experience"


def test_resume_section_detection():

    sample_resume = """
    SANSKRITI BHATTACHARYA

    EDUCATION
    B.Tech in Computer Science
    GPA: 8.79

    WORK EXPERIENCE
    Mihup
    Tech Intern

    PROJECTS
    DocuMind
    AI-powered document assistant

    SKILLS
    Python, Java, Machine Learning

    """

    result = detect_resume_sections(sample_resume)

    assert "education" in result["sections"]
    assert "work_experience" in result["sections"]
    assert "projects" in result["sections"]
    assert "skills" in result["sections"]

    assert result["section_count"] == 4


def test_empty_resume():

    result = detect_resume_sections("")

    assert result["sections"] == {}
    assert result["section_count"] == 0


def test_repeated_sections_are_merged():

    sample_resume = """
    EDUCATION
    B.Tech

    EDUCATION
    Higher Secondary
    """

    result = detect_resume_sections(sample_resume)

    assert result["section_count"] == 1
    assert "B.Tech" in result["sections"]["education"]
    assert "Higher Secondary" in result["sections"]["education"]


def test_resume_without_section_headings():

    sample_resume = """
    Sanskriti Bhattacharya
    B.Tech Computer Science
    Python, Java, Machine Learning
    Developed an AI document assistant.
    """

    result = detect_resume_sections(sample_resume)

    assert result["sections"] == {}
    assert "Sanskriti Bhattacharya" in result["unclassified_text"]
    assert "Python, Java, Machine Learning" in result["unclassified_text"]


def test_unknown_content_is_preserved():

    sample_resume = """
    EDUCATION
    B.Tech Computer Science

    SOMETHING DIFFERENT
    Additional candidate information
    """

    result = detect_resume_sections(sample_resume)

    assert "B.Tech Computer Science" in result["sections"]["education"]
    assert "SOMETHING DIFFERENT" in result["sections"]["education"]
    assert "Additional candidate information" in result["sections"]["education"]
