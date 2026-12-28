
import json
import re
import time

from google.genai import types

from app.schemas.mock_interview import (
    MockInterviewRequest,
    MockInterviewResponse,
    AnswerEvaluationRequest,
    AnswerEvaluation,
    InterviewEvaluationRequest,
    InterviewEvaluationResponse,
)

from app.services.gemini_service import get_gemini_client, MODEL_NAME


# ---------------------------------------------------------
# Gemini retry configuration
# ---------------------------------------------------------

MAX_ATTEMPTS = 3
RETRY_DELAYS = (2, 4)
GEMINI_TIMEOUT_MS = 30000

RETRYABLE_ERRORS = (
    "429",
    "500",
    "502",
    "503",
    "504",
    "UNAVAILABLE",
    "RESOURCE_EXHAUSTED",
    "INTERNAL",
    "DEADLINE_EXCEEDED",
    "TIMEOUT",
    "TIMED OUT",
    "CONNECTION RESET",
    "TEMPORARILY UNAVAILABLE",
)


def _is_retryable_error(error: Exception) -> bool:
    """Determine whether a Gemini error is temporary."""

    error_message = str(error).upper()

    return any(
        marker in error_message
        for marker in RETRYABLE_ERRORS
    )


def _generate_structured_response(prompt: str, response_schema):
    """
    Generate a structured JSON response using Gemini.

    Retry temporary API failures up to three times.
    Preserve schema validation and propagate permanent errors.
    """

    client = get_gemini_client(
        timeout_ms=GEMINI_TIMEOUT_MS
    )

    for attempt in range(MAX_ATTEMPTS):

        try:
            response = client.models.generate_content(
                model=MODEL_NAME,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=response_schema,
                    temperature=0.3,
                ),
            )

            if not response.text:
                raise ValueError(
                    "Gemini returned an empty response."
                )

            return response_schema.model_validate(
                json.loads(response.text)
            )

        except Exception as error:

            if (
                not _is_retryable_error(error)
                or attempt == MAX_ATTEMPTS - 1
            ):
                raise

            delay = RETRY_DELAYS[attempt]

            print(
                f"Temporary Gemini error during "
                f"attempt {attempt + 1}/{MAX_ATTEMPTS}: "
                f"{error}"
            )

            print(
                f"Retrying Mock Interview request "
                f"in {delay} seconds..."
            )

            time.sleep(delay)

    raise RuntimeError(
        "Gemini request failed after all retry attempts."
    )


# ---------------------------------------------------------
# Non-answer detection
# ---------------------------------------------------------


def _is_non_answer(answer: str) -> bool:
    """Identify blank answers and clear admissions of not knowing."""

    normalized = re.sub(
        r"[^\w\s]",
        "",
        answer.lower()
    ).strip()

    non_answers = {
        "",
        "dont know",
        "do not know",
        "i dont know",
        "i do not know",
        "not sure",
        "im not sure",
        "i am not sure",
        "no idea",
        "i have no idea",
        "idk",
        "skip",
        "pass",
        "no answer",
        "i cannot answer",
        "i cant answer",
    }

    return normalized in non_answers


# ---------------------------------------------------------
# Interview question generation
# ---------------------------------------------------------


def generate_interview_questions(
    request: MockInterviewRequest,
) -> MockInterviewResponse:
    """Generate job-specific mock interview questions."""

    prompt = f"""
You are an experienced professional interviewer.

Generate exactly {request.question_count} interview questions
for the following job opportunity.

JOB TITLE:
{request.job_title}

COMPANY:
{request.company_name or "Not specified"}

JOB DESCRIPTION:
{request.job_description or "Not provided. Use the job title and role to generate relevant questions."}

CANDIDATE RESUME:
{request.resume_text or "Not provided."}

INTERVIEW TYPE:
{request.interview_type}

DIFFICULTY:
{request.difficulty}

QUESTION GENERATION GUIDELINES:

1. Questions must be relevant to the actual job responsibilities
   and requirements.

2. When a job description is available, use this approximate
   distribution:
   - 70% questions based directly on the job description.
   - 20% practical, role-specific or workplace scenario questions.
   - 10% HR and behavioural questions.

   Adapt the distribution when necessary for the role and
   the amount of information available.

3. When no job description is provided, generate questions
   based on the job title and its professional domain.

4. Support all professional domains, including IT, finance,
   commerce, HR, marketing, science, research, laboratory work,
   operations, sales, education and other employment sectors.

5. If a resume is provided, use it to personalise relevant
   questions. Do not invent candidate experience.

6. Respect the selected interview type:
   - technical: job-related knowledge and practical skills.
   - hr: behavioural, communication and workplace questions.
   - project: project experience and practical application.
   - mixed: a balanced professional interview.

7. Questions must be unique, clear and suitable for the
   selected difficulty.

8. Hints should guide the candidate without revealing answers.

Return exactly the requested number of questions.
"""

    return _generate_structured_response(
        prompt,
        MockInterviewResponse,
    )


# ---------------------------------------------------------
# Individual answer evaluation
# ---------------------------------------------------------


def evaluate_interview_answer(
    request: AnswerEvaluationRequest,
) -> AnswerEvaluation:
    """Evaluate one candidate answer."""

    if _is_non_answer(request.answer):
        return AnswerEvaluation(
            overall_score=0,
            relevance=0,
            accuracy=0,
            clarity=0,
            strengths=[],
            improvements=[
                "Attempt every interview question instead of leaving it unanswered.",
                "If you are unfamiliar with the topic, explain your logical approach.",
                "Relate your answer to your education, projects, internships or other relevant experience."
            ],
            suggested_answer_outline=(
                "1. Identify what the question is asking. "
                "2. Explain what you know about the topic. "
                "3. Describe how you would approach the situation. "
                "4. Give a relevant example if available."
            ),
            feedback=(
                "No substantive answer was provided, so there was "
                "not enough information to evaluate your knowledge "
                "or communication skills. Try to explain your "
                "thought process even when you are unsure."
            ),
        )

    prompt = f"""
You are an experienced interviewer evaluating a candidate's answer.

JOB TITLE:
{request.job_title}

JOB DESCRIPTION:
{request.job_description or "Not provided."}

DIFFICULTY:
{request.difficulty}

INTERVIEW QUESTION:
{request.question}

CANDIDATE ANSWER:
{request.answer}

Evaluate the answer using these criteria:

1. Relevance: Does the answer address the question?
2. Accuracy: Is the information correct and professionally sound?
3. Clarity: Is the answer understandable, structured and concise?
4. Overall score: Consider all three criteria.

ANSWER QUALITY CLASSIFICATION:

First, internally determine which category best describes
the candidate's response:

- Incorrect: The candidate attempts the question but provides
  materially incorrect or misleading information.
- Incomplete: The answer is relevant but lacks important
  details, explanation or supporting examples.
- Irrelevant: The answer does not meaningfully address the question.
- Adequate: The answer addresses the question correctly but
  could be more detailed or structured.
- Strong: The answer is relevant, accurate and well explained.

Use this classification to guide your evaluation.
Explain the actual weakness in the feedback and improvements.

SCORING RULES:

- Give integer scores between 0 and 100.
- Evaluate only what the candidate actually wrote.
- Do not award marks for information that is not present.
- Do not penalise candidates for irrelevant omissions.
- For technical or domain questions, assess correctness.
- For behavioural questions, assess the relevance and quality
  of the example and explanation.
- A response that is unrelated to the question should receive
  a very low relevance score.
- An attempted but incorrect answer must not automatically
  receive the same score as an unanswered question.
- An incomplete but relevant answer should receive credit
  for the correct information it demonstrates.
- Do not give high scores merely because an answer sounds
  professional or uses sophisticated language.
- Do not assume practical experience when none is demonstrated.

FEEDBACK REQUIREMENTS:

- Identify genuine strengths only.
- Explain exactly what is missing or incorrect.
- Give specific, actionable improvements.
- If an answer is behavioural, suggest using a relevant
  real example and the STAR method.
- If the candidate lacks professional experience, explain
  how academic projects, internships or hypothetical
  workplace approaches can demonstrate relevant ability.
- Provide a suggested answer outline, not fabricated claims
  about the candidate's experience.

Be fair, objective, consistent and encouraging.
"""

    return _generate_structured_response(
        prompt,
        AnswerEvaluation,
    )


# ---------------------------------------------------------
# Complete interview evaluation
# ---------------------------------------------------------


def evaluate_interview_session(
    request: InterviewEvaluationRequest,
) -> InterviewEvaluationResponse:
    """Generate an overall evaluation of the complete interview."""

    answers_data = [
        {
            "question_id": item.question_id,
            "question": item.question,
            "candidate_answer": item.answer,
        }
        for item in request.answers
    ]

    prompt = f"""
You are an experienced interviewer preparing a final
mock interview performance report.

JOB TITLE:
{request.job_title}

JOB DESCRIPTION:
{request.job_description or "Not provided."}

CANDIDATE RESPONSES:
{json.dumps(answers_data, ensure_ascii=False, indent=2)}

Evaluate the candidate's overall interview performance.

ASSESSMENT CRITERIA:

1. Relevance: How well did the answers address the questions?
2. Accuracy: How correct and professionally appropriate
   were the answers?
3. Clarity: How clearly and logically were ideas communicated?
4. Overall performance: Consider the complete interview.

SCORING RULES:

- All scores must be integers between 0 and 100.
- Give equal importance to each question.
- Consider the quality of every submitted answer.
- A blank answer or clear admission of not knowing
  demonstrates no knowledge in that particular response.
- An attempted but incorrect answer should be distinguished
  from an unanswered question.
- An incomplete but relevant answer should receive credit
  for the correct information it demonstrates.
- Do not reward professional-sounding language without
  relevant content.
- Base scores only on the supplied answers.
- Consider the job description when available.
- Do not assume skills or experience that the candidate
  has not demonstrated.

IMPORTANT FAIRNESS REQUIREMENTS:

- Evaluate demonstrated performance, not assumed ability.
- Do not conclude that a candidate lacks actual knowledge
  simply because they did not demonstrate it in this interview.
- Do not conclude that a candidate is unqualified,
  unemployable or unsuitable for the profession based
  solely on a low mock interview score.
- When answers are blank or contain only admissions of
  not knowing, explain that insufficient evidence was
  provided to assess the candidate's knowledge.
- Recommend further preparation without making definitive
  judgments about the candidate's overall capability.
- Never make personal judgments about the candidate.

REPORT REQUIREMENTS:

- Identify recurring strengths and weaknesses.
- Distinguish knowledge gaps demonstrated in answers
  from communication problems and lack of practical examples.
- Do not describe an unanswered question as an incorrect
  technical answer.
- Give practical recommendations that address the
  candidate's actual weaknesses.
- Do not fabricate candidate achievements or experience.
- Keep the overall feedback specific to this interview
  and the selected job.

Write feedback in a professional, constructive and encouraging tone.

Return a fair, realistic and evidence-based evaluation.
"""

    return _generate_structured_response(
        prompt,
        InterviewEvaluationResponse,
    )
