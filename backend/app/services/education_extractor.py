
import re

from app.schemas.resume import EducationEntry


DEGREE_PATTERNS = [
    r"^b\.?\s*tech\b",
    r"^m\.?\s*tech\b",
    r"^bachelor",
    r"^master",
    r"^ph\.?d\b",
    r"^12th\s+board\b",
    r"^10th\s+board\b",
    r"^class\s+(xii|x|12|10)\b",
    r"^higher\s+secondary\b",
    r"^senior\s+secondary\b",
    r"^secondary\b",
]

INSTITUTION_KEYWORDS = [
    "university",
    "institute",
    "college",
    "school",
]


def is_degree_line(line: str) -> bool:
    """Check whether a line starts a new education record."""

    normalized = line.strip().lower()

    return any(
        re.match(pattern, normalized)
        for pattern in DEGREE_PATTERNS
    )


def extract_grade(text: str):
    """Extract GPA or percentage when explicitly available."""

    gpa_match = re.search(
        r"(?:gpa|cgpa)\s*[:\-]?\s*([\d.]+)",
        text,
        re.IGNORECASE,
    )

    if gpa_match:
        return f"GPA: {gpa_match.group(1)}"

    percentage_match = re.search(
        r"([\d.]+)\s*%",
        text,
        re.IGNORECASE,
    )

    if percentage_match:
        return f"{percentage_match.group(1)}%"

    return None


def extract_year(text: str):
    """Extract a standalone four-digit year."""

    match = re.search(
        r"(?<!\d)(19\d{2}|20\d{2})(?!\d)",
        text,
    )

    return match.group(1) if match else None


def is_institution_line(line: str) -> bool:
    """Identify likely institution names."""

    normalized = line.lower()

    return any(
        keyword in normalized
        for keyword in INSTITUTION_KEYWORDS
    )


def parse_education_record(lines: list[str]) -> EducationEntry:
    """Convert one education record into a structured entry."""

    first_line = lines[0].strip()

    degree = first_line
    institution = None
    field_of_study = None

    # Identify institution and board information.
    if "," in first_line:
        parts = [
            part.strip()
            for part in first_line.split(",")
            if part.strip()
        ]

        degree = parts[0]

        if len(parts) >= 2:
            institution = parts[-1]

        board = ", ".join(parts[1:-1])

    else:
        board = None

    grade = extract_grade("\n".join(lines))
    year = extract_year("\n".join(lines))

    # Identify the institution on a separate line.
    if institution is None:
        for line in lines[1:]:
            if is_institution_line(line):
                institution = line.strip()
                break

    # Extract the field of study from degree and continuation lines.
    if re.match(r"^(b\.?\s*tech|m\.?\s*tech|bachelor|master)", first_line, re.I):
        field_parts = []

        first_field = re.sub(
            r"^(b\.?\s*tech|m\.?\s*tech|bachelor(?:'s)?|master(?:'s)?)\s*(?:in)?\s*",
            "",
            first_line,
            flags=re.IGNORECASE,
        ).strip()

        if first_field:
            field_parts.append(first_field)

        for line in lines[1:]:
            normalized = line.strip()

            if (
                not normalized
                or is_institution_line(normalized)
                or extract_grade(normalized)
                or extract_year(normalized)
                or normalized.lower() == "(ongoing)"
            ):
                continue

            field_parts.append(normalized)

        field_of_study = " ".join(field_parts).strip() or None

    description_parts = []

    if board:
        description_parts.append(f"Board: {board}")

    if "(ongoing)" in "\n".join(lines).lower():
        description_parts.append("Ongoing")

    return EducationEntry(
        degree=degree,
        institution=institution,
        field_of_study=field_of_study,
        start_date=None,
        end_date=year,
        grade=grade,
        description="; ".join(description_parts) or None,
    )


def extract_education(education_text: str) -> list[EducationEntry]:
    """
    Extract education records from a resume education section.

    The extractor only fills fields supported by the text.
    """

    if not education_text or not education_text.strip():
        return []

    lines = [
        line.strip()
        for line in education_text.splitlines()
        if line.strip()
    ]

    records = []
    current_record = []

    for line in lines:
        if is_degree_line(line):

            if current_record:
                records.append(current_record)

            current_record = [line]

        elif current_record:
            current_record.append(line)

    if current_record:
        records.append(current_record)

    return [
        parse_education_record(record)
        for record in records
    ]
