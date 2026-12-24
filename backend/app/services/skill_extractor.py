
import re


SKILL_ALIASES = {
    "Python": ["python"],
    "Java": ["java"],
    "C": ["c programming", "c language"],
    "C++": ["c++"],
    "JavaScript": ["javascript", "js"],
    "TypeScript": ["typescript", "ts"],
    "HTML": ["html"],
    "CSS": ["css"],
    "SQL": ["sql"],
    "MySQL": ["mysql"],
    "PostgreSQL": ["postgresql", "postgres"],
    "MongoDB": ["mongodb"],
    "Firebase": ["firebase"],
    "Machine Learning": ["machine learning", "ml"],
    "Deep Learning": ["deep learning"],
    "Natural Language Processing": [
        "natural language processing",
        "nlp",
    ],
    "Artificial Intelligence": [
        "artificial intelligence",
        "ai",
    ],
    "Generative AI": ["generative ai", "gen ai", "genai"],
    "PyTorch": ["pytorch"],
    "TensorFlow": ["tensorflow"],
    "Scikit-learn": ["scikit-learn", "sklearn"],
    "Pandas": ["pandas"],
    "NumPy": ["numpy"],
    "Matplotlib": ["matplotlib"],
    "React": ["react", "react.js"],
    "Next.js": ["next.js"],
    "Node.js": ["node.js", "nodejs"],
    "FastAPI": ["fastapi"],
    "Flask": ["flask"],
    "Django": ["django"],
    "Git": ["git"],
    "GitHub": ["github"],
    "Docker": ["docker"],
    "REST API": ["rest api", "restful api"],
    "Streamlit": ["streamlit"],
    "Power BI": ["power bi"],
    "Microsoft Excel": ["microsoft excel", "ms excel"],
    "Tableau": ["tableau"],
}


def extract_technical_skills(skills_text: str) -> list[str]:
    """
    Extract recognized technical skills.

    Matching is case-insensitive.
    Duplicate skills are removed.
    Results follow their first appearance in the text.
    """

    if not skills_text or not skills_text.strip():
        return []

    normalized_text = skills_text.lower()

    found_skills = []

    for standard_name, aliases in SKILL_ALIASES.items():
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

                if (
                    earliest_position is None
                    or position < earliest_position
                ):
                    earliest_position = position

        if earliest_position is not None:
            found_skills.append(
                (earliest_position, standard_name)
            )

    found_skills.sort(key=lambda item: item[0])

    return [
        skill_name
        for _, skill_name in found_skills
    ]
