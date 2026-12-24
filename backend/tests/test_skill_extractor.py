
from app.services.skill_extractor import extract_technical_skills


def test_basic_skill_extraction():
    text = "Python, Java, SQL, HTML and CSS"

    result = extract_technical_skills(text)

    assert "Python" in result
    assert "Java" in result
    assert "SQL" in result
    assert "HTML" in result
    assert "CSS" in result


def test_case_insensitive_matching():
    text = "PYTHON, machine learning, and tensorflow"

    result = extract_technical_skills(text)

    assert "Python" in result
    assert "Machine Learning" in result
    assert "TensorFlow" in result


def test_duplicate_skills_are_removed():
    text = "Python, Python, PYTHON, Java"

    result = extract_technical_skills(text)

    assert result.count("Python") == 1
    assert result.count("Java") == 1


def test_empty_input():
    assert extract_technical_skills("") == []


def test_unknown_skills_are_not_invented():
    text = "Some imaginary technology"

    result = extract_technical_skills(text)

    assert result == []
