
import re

from app.schemas.resume import ExperienceEntry


MONTHS = (
    "January|February|March|April|May|June|July|August|"
    "September|October|November|December|Jan|Feb|Mar|Apr|"
    "Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec"
)

MONTH_DATE_RANGE_PATTERN = re.compile(
    rf"(?P<start_month>{MONTHS})\.?\s+"
    rf"(?P<start_year>(?:19|20)\d{{2}})\s*[-–—]\s*"
    rf"(?P<end_month>{MONTHS})\.?\s+"
    rf"(?P<end_year>(?:19|20)\d{{2}})",
    re.IGNORECASE,
)

YEAR_DATE_RANGE_PATTERN = re.compile(
    r"(?P<start_year>(?:19|20)\d{2})"
    r"\s*[-–—]\s*"
    r"(?P<end_year>(?:19|20)\d{2})"
)

METADATA_LABELS = {
    "certificate",
    "certificates",
    "view certificate",
    "certificate link",
    "experience letter",
}

BULLET_PATTERN = re.compile(r"^[•●▪◦·*-]\s*")

JOB_TITLE_KEYWORDS = {
    "intern",
    "engineer",
    "developer",
    "manager",
    "analyst",
    "designer",
    "consultant",
    "researcher",
    "associate",
    "executive",
    "lead",
    "architect",
    "scientist",
    "trainee",
    "director",
    "officer",
    "specialist",
    "assistant",
    "administrator",
}


def clean_bullet(line: str) -> str:
    return BULLET_PATTERN.sub("", line.strip()).strip()


def is_bullet(line: str) -> bool:
    return bool(BULLET_PATTERN.match(line.strip()))


def is_metadata(line: str) -> bool:
    return line.strip().lower() in METADATA_LABELS


def is_date_range(line: str) -> bool:
    return bool(
        MONTH_DATE_RANGE_PATTERN.search(line)
        or YEAR_DATE_RANGE_PATTERN.search(line)
    )


def extract_dates(text: str) -> tuple[str | None, str | None]:
    month_match = MONTH_DATE_RANGE_PATTERN.search(text)

    if month_match:
        start = (
            f"{month_match.group('start_month')} "
            f"{month_match.group('start_year')}"
        )
        end = (
            f"{month_match.group('end_month')} "
            f"{month_match.group('end_year')}"
        )
        return start, end

    year_match = YEAR_DATE_RANGE_PATTERN.search(text)

    if year_match:
        return (
            year_match.group("start_year"),
            year_match.group("end_year"),
        )

    return None, None


def looks_like_job_title(text: str) -> bool:
    words = set(re.findall(r"[a-z]+", text.lower()))
    return bool(words & JOB_TITLE_KEYWORDS)


def get_meaningful_lines(lines: list[str]) -> list[str]:
    return [
        line.strip()
        for line in lines
        if line.strip() and not is_metadata(line)
    ]


def infer_company_and_title(
    lines: list[str],
) -> tuple[str | None, str | None]:

    meaningful = get_meaningful_lines(lines)

    if not meaningful:
        return None, None

    if len(meaningful) == 1:
        return meaningful[0], None

    first = meaningful[0]
    second = meaningful[1]

    if looks_like_job_title(first) and not looks_like_job_title(second):
        return second, first

    return first, second


def separate_details(
    lines: list[str],
    existing_job_title: str | None = None,
) -> tuple[str | None, list[str], list[str]]:

    meaningful = get_meaningful_lines(lines)

    job_title = existing_job_title
    responsibilities = []
    additional_context = []

    if job_title is None:
        for index, line in enumerate(meaningful):
            if not is_bullet(line):
                job_title = line
                meaningful = meaningful[index + 1:]
                break

    for line in meaningful:
        cleaned = clean_bullet(line)

        if not cleaned:
            continue

        if is_bullet(line):
            responsibilities.append(cleaned)
        else:
            additional_context.append(cleaned)

    return job_title, responsibilities, additional_context


def extract_experience(
    experience_text: str,
) -> list[ExperienceEntry]:

    if not experience_text or not experience_text.strip():
        return []

    lines = [
        line.strip()
        for line in experience_text.splitlines()
        if line.strip()
    ]

    date_indices = [
        index
        for index, line in enumerate(lines)
        if is_date_range(line)
    ]

    # Handle records where dates are unavailable.
    if not date_indices:

        meaningful = get_meaningful_lines(lines)

        if not meaningful:
            return []

        company = meaningful[0]
        job_title = (
            meaningful[1]
            if len(meaningful) >= 2
            else None
        )

        remaining = meaningful[2:]

        responsibilities = [
            clean_bullet(line)
            for line in remaining
            if is_bullet(line)
        ]

        additional_context = [
            clean_bullet(line)
            for line in remaining
            if not is_bullet(line) and clean_bullet(line)
        ]

        return [
            ExperienceEntry(
                company=company,
                job_title=job_title,
                responsibilities=responsibilities,
                additional_context=additional_context,
            )
        ]

    records = []

    for position, date_index in enumerate(date_indices):

        previous_date = (
            date_indices[position - 1]
            if position > 0
            else -1
        )

        next_date = (
            date_indices[position + 1]
            if position + 1 < len(date_indices)
            else len(lines)
        )

        before = lines[previous_date + 1:date_index]
        after = lines[date_index + 1:next_date]

        # Identify the company and title.
        if position == 0:
            company, job_title = infer_company_and_title(before)

        else:
            # Between two dates, the final non-bullet line
            # identifies the company for the next experience.
            company_candidates = [
                line
                for line in get_meaningful_lines(before)
                if not is_bullet(line)
            ]

            company = (
                company_candidates[-1]
                if company_candidates
                else None
            )

            job_title = None

        # The next company's name can appear after the current
        # experience's responsibilities. Remove it from this
        # experience so it is not incorrectly stored as context.
        if position + 1 < len(date_indices):
            for index in range(len(after) - 1, -1, -1):
                line = after[index]

                if (
                    line.strip()
                    and not is_bullet(line)
                    and not is_metadata(line)
                ):
                    after.pop(index)
                    break

        (
            job_title,
            responsibilities,
            additional_context,
        ) = separate_details(after, job_title)

        start_date, end_date = extract_dates(lines[date_index])

        records.append(
            ExperienceEntry(
                company=company,
                job_title=job_title,
                start_date=start_date,
                end_date=end_date,
                responsibilities=responsibilities,
                additional_context=additional_context,
            )
        )

    return records
