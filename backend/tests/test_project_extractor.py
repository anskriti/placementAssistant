
from app.services.project_extractor import (
    extract_projects,
    extract_project_technologies,
)


def test_extracts_multiple_projects():
    projects_text = """
    DocuMind – AI-Powered Document Intelligence Assistant
    • Developed an application using Gemini embeddings and FAISS
    • Built a Streamlit frontend with FastAPI backend

    Student Management System - Python, Pandas, Matplotlib
    • Works with CSV files
    • Plots graphs using Matplotlib
    """

    result = extract_projects(projects_text)

    assert len(result) == 2

    assert result[0].name == (
        "DocuMind – AI-Powered Document Intelligence Assistant"
    )

    assert "Gemini" in result[0].technologies
    assert "FAISS" in result[0].technologies
    assert "Streamlit" in result[0].technologies
    assert "FastAPI" in result[0].technologies

    assert result[1].name == "Student Management System"
    assert "Python" in result[1].technologies
    assert "Pandas" in result[1].technologies


def test_extracts_technologies_in_order():
    result = extract_project_technologies(
        "Python, Pandas, Matplotlib"
    )

    assert result == [
        "Python",
        "Pandas",
        "Matplotlib",
    ]


def test_empty_projects_section():
    assert extract_projects("") == []


def test_project_without_technologies():
    result = extract_projects(
        """
        Insurance System with Tracking Manager
        • Designed a course project.
        """
    )

    assert len(result) == 1
    assert result[0].name == (
        "Insurance System with Tracking Manager"
    )
    assert result[0].technologies == []

def test_wrapped_bullets_and_metadata_are_handled():
    projects_text = """
    DocuMind – AI-Powered Document Intelligence Assistant
    • Developed an application that supports PDF, DOCX, XLSX,
      CSV, and TXT documents
    • Built a Streamlit frontend with FastAPI backend
    Live Demo
    GitHub
    github.com/example/documind

    Student Management System - Python, Pandas, Matplotlib
    • Works with CSV files
    """

    result = extract_projects(projects_text)

    assert len(result) == 2
    assert result[0].name == (
        "DocuMind – AI-Powered Document Intelligence Assistant"
    )
    assert "and TXT documents" in result[0].description
    assert "Live Demo" not in result[0].description
    assert "GitHub" not in result[0].description


def test_extracts_c_and_time_header_from_project_title():
    projects_text = """
    Library Management System - C, Time.h
    • Implemented borrowing and returning of books.
    """

    result = extract_projects(projects_text)

    assert len(result) == 1
    assert result[0].name == "Library Management System"
    assert "C" in result[0].technologies
    assert "Time.h" in result[0].technologies
