
from app.services.resume_structurer import structure_resume


def test_structure_resume_extracts_skills():
    sections = {
        "skills": "Python, Java, Machine Learning, SQL, React"
    }

    result = structure_resume(sections)

    assert result.technical_skills == [
        "Python",
        "Java",
        "Machine Learning",
        "SQL",
        "React",
    ]


def test_structure_resume_without_skills():
    sections = {
        "education": "B.Tech in Computer Science"
    }

    result = structure_resume(sections)

    assert result.technical_skills == []


def test_structure_resume_with_empty_skills():
    sections = {
        "skills": ""
    }

    result = structure_resume(sections)

    assert result.technical_skills == []


def test_structure_resume_extracts_education():
    sections = {
        "education": """
        B. Tech in Computer Science & Engineering
        Institute of Engineering And Management, Kolkata
        GPA: 8.79
        12th Board, WBCHSE, Rampurhat Girls' High School
        2021
        Percentage: 92.8%
        """
    }

    result = structure_resume(sections)

    assert len(result.education) == 2

    assert result.education[0].degree == (
        "B. Tech in Computer Science & Engineering"
    )

    assert result.education[0].grade == "GPA: 8.79"

    assert result.education[1].end_date == "2021"
    assert result.education[1].grade == "92.8%"
def test_structure_resume_extracts_projects():
    sections = {
        "projects": """
        DocuMind - AI-Powered Document Intelligence Assistant
        • Built using Python, Gemini and FAISS
        """
    }

    result = structure_resume(sections)

    assert len(result.projects) == 1
    assert result.projects[0].name == (
        "DocuMind - AI-Powered Document Intelligence Assistant"
    )
    assert "Python" in result.projects[0].technologies
    assert "Gemini" in result.projects[0].technologies
    assert "FAISS" in result.projects[0].technologies