
import re
from typing import Optional


# Maps different resume heading formats
# to standardized section names.
SECTION_ALIASES = {
    "professional_summary": [
        "summary",
        "professional summary",
        "profile summary",
        "career summary",
        "career objective",
        "objective",
        "about me",
        "profile",
        "professional profile",
        "personal profile",
    ],
    "education": [
        "education",
        "educational background",
        "academic background",
        "academic qualifications",
        "qualifications",
        "education and qualifications",
        "academic details",
    ],
    "work_experience": [
        "work experience",
        "professional experience",
        "employment history",
        "work history",
        "experience",
        "internship experience",
        "internships",
        "work and experience",
        "career history",
        "professional background",
    ],
    "projects": [
        "projects",
        "personal projects",
        "academic projects",
        "project experience",
        "selected projects",
        "key projects",
        "technical projects",
        "project work",
    ],
    "skills": [
        "skills",
        "technical skills",
        "core skills",
        "key skills",
        "core competencies",
        "technical competencies",
        "tools and technologies",
        "tools technologies",
        "technical proficiency",
        "programming languages",
        "technical expertise",
        "areas of expertise",
        "competencies",
        "technologies",
        "technology stack",
        "tech stack",
    ],
    "certifications": [
        "certifications",
        "certificates",
        "licenses and certifications",
        "professional certifications",
        "courses and certifications",
        "certification courses",
        "training and certifications",
    ],
    "achievements": [
        "achievements",
        "awards",
        "awards and achievements",
        "honors and awards",
        "honours and awards",
        "accomplishments",
        "recognitions",
        "awards and honors",
    ],
    "extracurricular": [
        "extracurricular",
        "extracurricular activities",
        "extra curricular activities",
        "extracurricular achievements",
        "activities",
        "volunteer experience",
        "volunteering",
        "leadership activities",
        "positions of responsibility",
        "co curricular activities",
        "co curricular",
    ],
    "personal_details": [
        "personal details",
        "personal information",
        "contact details",
        "contact information",
        "personal data",
    ],
    "declaration": [
        "declaration",
    ],
}


def normalize_heading(text: str) -> str:
    """
    Normalize a possible resume heading.

    Examples:
        '1. WORK EXPERIENCE:' -> 'work experience'
        'Tools & Technologies' -> 'tools technologies'
        'TECHNICAL SKILLS:' -> 'technical skills'
    """

    text = text.strip().lower()

    # Remove numbering at the beginning.
    text = re.sub(r"^\s*\d+[\s.)-]+", "", text)

    # Convert symbols and punctuation into spaces.
    text = re.sub(r"[^a-z0-9\s]", " ", text)

    # Normalize whitespace.
    text = re.sub(r"\s+", " ", text)

    return text.strip()


def build_heading_lookup() -> dict:
    """
    Build a lookup from heading aliases
    to standardized section names.
    """

    lookup = {}

    for section_name, aliases in SECTION_ALIASES.items():
        for alias in aliases:
            lookup[normalize_heading(alias)] = section_name

    return lookup


HEADING_LOOKUP = build_heading_lookup()


def detect_section_heading(line: str) -> Optional[str]:
    """
    Identify whether a line is a recognized
    resume section heading.
    """

    normalized = normalize_heading(line)

    return HEADING_LOOKUP.get(normalized)


def detect_resume_sections(resume_text: str) -> dict:
    """
    Divide extracted resume text into sections.

    Text before the first recognized heading
    is preserved as unclassified header text.

    Repeated section headings are merged.

    Unknown content is preserved rather than discarded.
    """

    if not resume_text or not resume_text.strip():
        return {
            "sections": {},
            "detected_sections": [],
            "unclassified_text": "",
            "section_count": 0,
        }

    sections = {}
    unclassified_lines = []

    current_section = "header"
    current_lines = []

    def save_current_section():
        content = "\n".join(current_lines).strip()

        if not content:
            return

        if current_section == "header":
            unclassified_lines.append(content)
        else:
            if current_section in sections:
                sections[current_section] += "\n" + content
            else:
                sections[current_section] = content

    for line in resume_text.splitlines():

        detected_heading = detect_section_heading(line)

        if detected_heading:
            save_current_section()

            current_section = detected_heading
            current_lines = []

        else:
            current_lines.append(line)

    save_current_section()

    return {
        "sections": sections,
        "detected_sections": list(sections.keys()),
        "unclassified_text": "\n".join(unclassified_lines).strip(),
        "section_count": len(sections),
    }
