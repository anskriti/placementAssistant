
from app.services.education_extractor import extract_education


def test_extracts_multiple_education_records():
    education_text = """
    B. Tech in Computer Science & Engineering
    with specialization in Internet of Things
    (ongoing)
    Institute of Engineering And Management, Kolkata
    GPA: 8.79 (till Semester VIII)
    12th Board, WBCHSE, Rampurhat Girls' High School
    2021
    Percentage: 92.8%
    10th Board, WBBSE, Rampurhat Girls' High School
    2019
    Percentage: 94%
    """

    result = extract_education(education_text)

    assert len(result) == 3

    assert result[0].institution == (
        "Institute of Engineering And Management, Kolkata"
    )

    assert result[0].grade == "GPA: 8.79"

    assert result[1].end_date == "2021"
    assert result[1].grade == "92.8%"

    assert result[2].end_date == "2019"
    assert result[2].grade == "94%"


def test_empty_education_section():
    assert extract_education("") == []


def test_unknown_information_remains_empty():
    result = extract_education(
        "B.Tech in Computer Science"
    )

    assert len(result) == 1
    assert result[0].institution is None
    assert result[0].grade is None
