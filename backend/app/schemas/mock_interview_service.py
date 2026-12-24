
import json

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


def _generate_structured_response(prompt: str, response_schema):
    """Generate a structured JSON response using Gemini."""

    client = get_gemini_client()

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
        raise ValueError("Gemini returned an empty response.")

    return response_schema.model_validate(
        json.loads(response.text)
    )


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


def evaluate_interview_answer(
    request: AnswerEvaluationRequest,
) -> AnswerEvaluation:
    """Evaluate one candidate answer."""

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

SCORING RULES:

- Give integer scores between 0 and 100.
- Evaluate only what the candidate actually wrote.
- Do not award marks for information that is not present.
- Do not penalise candidates for irrelevant omissions.
- For technical or domain questions, assess correctness.
- For behavioural questions, assess the relevance and quality
  of the example and explanation.
- Provide specific, constructive feedback.
- List genuine strengths and actionable improvements.
- Provide a suggested answer outline, not fabricated claims
  about the candidate's experience.

Be fair, objective and encouraging.
"""

    return _generate_structured_response(
        prompt,
        AnswerEvaluation,
    )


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

Evaluate the candidate's overall performance.

ASSESSMENT CRITERIA:

1. Relevance: How well did the answers address the questions?
2. Accuracy: How correct and professionally appropriate
   were the answers?
3. Clarity: How clearly and logically were ideas communicated?
4. Overall performance: Consider the complete interview.

SCORING RULES:

- All scores must be integers between 0 and 100.
- Base scores only on the supplied answers.
- Do not assume skills or experience that the candidate
  has not demonstrated.
- Consider the job description when available.
- Identify recurring strengths and weaknesses.
- Give practical recommendations for improvement.
- Do not fabricate candidate achievements or experience.

Return a fair, constructive and realistic evaluation.
"""

    return _generate_structured_response(
        prompt,
        InterviewEvaluationResponse,
    )
