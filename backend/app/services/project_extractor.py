
import re

from app.schemas.resume import ProjectEntry


TECHNOLOGY_ALIASES = {
    "Python": ["python"],
    "Java": ["java"],
    "C++": ["c++"],
    "JavaScript": ["javascript"],
    "TypeScript": ["typescript"],
    "HTML": ["html"],
    "CSS": ["css"],
    "SQL": ["sql"],
    "Pandas": ["pandas"],
    "NumPy": ["numpy"],
    "Matplotlib": ["matplotlib"],
    "Scikit-learn": ["scikit-learn", "sklearn"],
    "PyTorch": ["pytorch"],
    "TensorFlow": ["tensorflow"],
    "Gemini": ["gemini"],
    "FAISS": ["faiss"],
    "BM25": ["bm25"],
    "Time.h": ["time.h"],
    "Streamlit": ["streamlit"],
    "FastAPI": ["fastapi"],
    "Flask": ["flask"],
    "Django": ["django"],
    "React": ["react"],
    "Next.js": ["next.js"],
    "Node.js": ["node.js", "nodejs"],
    "Firebase": ["firebase"],
    "MongoDB": ["mongodb"],
    "MySQL": ["mysql"],
    "PostgreSQL": ["postgresql", "postgres"],
    "Docker": ["docker"],
    "Git": ["git"],
    "GitHub": ["github"],
    "Vercel": ["vercel"],
    "RAG": ["retrieval-augmented generation"],
}


BULLET_PATTERN = re.compile(r"^[•●▪◦*-]\s*")

PROJECT_KEYWORDS = [
    "system", "assistant", "application", "platform",
    "classification", "classifier", "management",
    "manager", "website", "web app", "portal",
    "dashboard", "chatbot", "tracker", "prediction",
    "detection", "recognition", "analyzer", "analysis",
    "automation", "engine", "model",
]


def extract_project_technologies(text: str) -> list[str]:
    if not text:
        return []

    normalized_text = text.lower()
    found = []

    for technology, aliases in TECHNOLOGY_ALIASES.items():
        earliest_position = None

        for alias in aliases:
            pattern = (
                r"(?<![a-z0-9])"
                + re.escape(alias)
                + r"(?![a-z0-9])"
            )

            match = re.search(pattern, normalized_text)

            if match:
                position = match.start()

                if earliest_position is None or position < earliest_position:
                    earliest_position = position

        if earliest_position is not None:
            found.append((earliest_position, technology))

    found.sort(key=lambda item: item[0])

    return [technology for _, technology in found]


def is_metadata_line(line: str) -> bool:
    normalized = line.strip().lower()

    metadata_labels = {
        "live demo",
        "demo",
        "github",
        "git hub",
        "source code",
        "github repository",
        "view project",
        "project link",
        "demo link",
    }

    normalized = normalized.rstrip(" :.-")

    if normalized in metadata_labels:
        return True

    if re.match(
        r"^(https?://|www\.|github\.com/)",
        normalized,
    ):
        return True

    return False


def is_project_heading(line: str) -> bool:
    if not line or BULLET_PATTERN.match(line):
        return False

    if is_metadata_line(line):
        return False

    if len(line) > 120:
        return False

    normalized = line.lower()

    return any(
        keyword in normalized
        for keyword in PROJECT_KEYWORDS
    )


def extract_project_name(title: str) -> str:
    parts = re.split(r"\s+-\s+", title, maxsplit=1)

    if len(parts) != 2:
        return title.strip()

    project_name, technology_text = parts

    technologies = extract_project_technologies(technology_text)

    suffix_tokens = [
        token.strip().lower()
        for token in re.split(r"[,/&+]", technology_text)
    ]

    if technologies or any(
        token in {"c", "time.h"}
        for token in suffix_tokens
    ):
        return project_name.strip()

    return title.strip()


def extract_projects(projects_text: str) -> list[ProjectEntry]:
    if not projects_text or not projects_text.strip():
        return []

    records = []
    current_record = None

    for raw_line in projects_text.splitlines():
        line = raw_line.strip()

        if not line:
            continue

        if is_metadata_line(line):
            continue

        bullet_match = BULLET_PATTERN.match(line)

        if bullet_match:
            if current_record is not None:
                description = BULLET_PATTERN.sub("", line).strip()
                current_record["description_lines"].append(description)

            continue

        if is_project_heading(line):
            if current_record is not None:
                records.append(current_record)

            current_record = {
                "title": line,
                "description_lines": [],
            }

            continue

        # A non-heading, non-bullet line may be a wrapped
        # continuation of the previous bullet.
        if current_record is not None:
            if current_record["description_lines"]:
                current_record["description_lines"][-1] += " " + line
            else:
                current_record["description_lines"].append(line)

    if current_record is not None:
        records.append(current_record)

    projects = []

    for record in records:
        description = "\n".join(
            record["description_lines"]
        ).strip()

        complete_text = record["title"] + "\n" + description

        technologies = extract_project_technologies(complete_text)

        # C is deliberately recognised only in an explicit
        # technology suffix, avoiding accidental matches in prose.
        title_parts = re.split(
            r"\s+-\s+",
            record["title"],
            maxsplit=1,
        )

        if len(title_parts) == 2:
            suffix_tokens = [
                token.strip().lower()
                for token in re.split(r"[,/&+]", title_parts[1])
            ]

            if "c" in suffix_tokens and "C" not in technologies:
                technologies.append("C")

        projects.append(
            ProjectEntry(
                name=extract_project_name(record["title"]),
                description=description or None,
                technologies=technologies,
            )
        )

    return projects
