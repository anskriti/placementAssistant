
from app.services.experience_extractor import extract_experience


def test_company_date_job_title_format():
    text = """
    Mihup
    June 2025 - Sep 2025
    Tech Intern
    · Working on voice-based assistants
    """

    result = extract_experience(text)

    assert len(result) == 1
    assert result[0].company == "Mihup"
    assert result[0].job_title == "Tech Intern"
    assert result[0].start_date == "June 2025"
    assert result[0].end_date == "Sep 2025"
    assert "Working on voice-based assistants" in result[0].responsibilities


def test_job_title_company_date_format():
    text = """
    Software Engineer
    ABC Technologies
    2023 - 2025
    Developed backend services
    """

    result = extract_experience(text)

    assert len(result) == 1
    assert result[0].job_title == "Software Engineer"
    assert result[0].company == "ABC Technologies"
    assert result[0].start_date == "2023"
    assert result[0].end_date == "2025"


def test_company_job_title_date_format():
    text = """
    Google
    Software Engineering Intern
    May 2024 - Aug 2024
    Worked on backend development
    """

    result = extract_experience(text)

    assert len(result) == 1
    assert result[0].company == "Google"
    assert result[0].job_title == "Software Engineering Intern"


def test_multiple_experiences():
    text = """
    Mihup
    June 2025 - Sep 2025
    Tech Intern
    · Working on voice-based assistants

    ABC Technologies
    January 2024 - March 2024
    Software Intern
    · Developed APIs
    """

    result = extract_experience(text)

    assert len(result) == 2
    assert result[0].company == "Mihup"
    assert result[1].company == "ABC Technologies"
    assert result[1].job_title == "Software Intern"


def test_missing_dates():
    text = """
    ABC Technologies
    Software Engineer
    Developed backend services
    """

    result = extract_experience(text)

    assert len(result) == 1
    assert result[0].company == "ABC Technologies"
    assert result[0].job_title == "Software Engineer"
    assert result[0].start_date is None
    assert result[0].end_date is None


def test_empty_experience_section():
    assert extract_experience("") == []


def test_certificate_metadata_is_not_responsibility():
    text = """
    Mihup
    June 2025 - Sep 2025
    Tech Intern
    Certificate
    · Working on voice-based assistants
    """

    result = extract_experience(text)

    assert len(result) == 1
    assert "Certificate" not in result[0].responsibilities


def test_unknown_fields_are_not_invented():
    text = """
    ABC Technologies
    Software Engineer
    """

    result = extract_experience(text)

    assert len(result) == 1
    assert result[0].employment_type is None
    assert result[0].responsibilities == []


def test_additional_context_is_separated_from_responsibilities():
    text = """
    Institute of Engineering and Management SaltLake
    Aug 2024 - Oct 2024
    Research Intern
    Centre of Excellence on Cloud Computing and IoT
    · Researched about Quality of Service aware Internet of Thing networks and solutions
    """

    result = extract_experience(text)

    assert len(result) == 1
    assert result[0].company == "Institute of Engineering and Management SaltLake"
    assert result[0].job_title == "Research Intern"

    assert result[0].additional_context == [
        "Centre of Excellence on Cloud Computing and IoT"
    ]

    assert result[0].responsibilities == [
        "Researched about Quality of Service aware Internet of Thing networks and solutions"
    ]
