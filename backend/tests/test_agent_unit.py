
from unittest.mock import Mock, patch
from uuid import UUID

import pytest

from app.agent.graph import (
    AgentDecision,
    detect_mock_interview_followup,
    execute_tool,
    format_conversation_history,
    format_mock_interview_result,
    get_previous_messages,
    handle_error,
    route_after_classification,
    route_after_execution,
    route_after_tool_selection,
    select_tool,
)
from app.agent.tools import (
    run_application_query,
    run_mock_interview,
    run_skill_planner,
)


# ---------------------------------------------------------
# Conversation helpers
# ---------------------------------------------------------


def test_get_previous_messages_removes_current_message():
    state = {
        "message": "Hello",
        "messages": [
            {"role": "user", "content": "Previous question"},
            {"role": "assistant", "content": "Previous answer"},
            {"role": "user", "content": "Hello"},
        ],
    }

    result = get_previous_messages(state)

    assert len(result) == 2
    assert result[-1]["content"] == "Previous answer"


def test_get_previous_messages_ignores_invalid_messages():
    state = {
        "message": "Current",
        "messages": [
            {"role": "system", "content": "Ignore"},
            {"role": "user", "content": ""},
            {"role": "assistant", "content": "Valid answer"},
            "invalid message",
        ],
    }

    result = get_previous_messages(state)

    assert result == [
        {"role": "assistant", "content": "Valid answer"}
    ]


def test_get_previous_messages_keeps_only_last_twelve():
    state = {
        "message": "Current",
        "messages": [
            {"role": "user", "content": f"Message {i}"}
            for i in range(15)
        ],
    }

    result = get_previous_messages(state)

    assert len(result) == 12
    assert result[0]["content"] == "Message 3"


def test_format_conversation_history():
    messages = [
        {"role": "user", "content": "Hello"},
        {"role": "assistant", "content": "Welcome"},
    ]

    result = format_conversation_history(messages)

    assert "USER: Hello" in result
    assert "ASSISTANT: Welcome" in result


def test_format_empty_conversation_history():
    assert (
        format_conversation_history([])
        == "No previous conversation messages."
    )


# ---------------------------------------------------------
# Mock Interview follow-up detection
# ---------------------------------------------------------


def test_detect_mock_interview_followup():
    state = {
        "message": "Python Developer",
        "messages": [
            {
                "role": "assistant",
                "content": (
                    "Which job role would you like to practise "
                    "for in your mock interview?"
                ),
            }
        ],
    }

    result = detect_mock_interview_followup(state)

    assert result == {
        "intent": "mock_interview",
        "tool_input": {"job_title": "Python Developer"},
    }


def test_followup_detection_ignores_unrelated_messages():
    state = {
        "message": "Python Developer",
        "messages": [
            {
                "role": "assistant",
                "content": "How can I help you today?",
            }
        ],
    }

    assert detect_mock_interview_followup(state) is None


def test_followup_detection_ignores_questions():
    state = {
        "message": "What is Python Developer?",
        "messages": [
            {
                "role": "assistant",
                "content": "Which job role would you like to practise?",
            }
        ],
    }

    assert detect_mock_interview_followup(state) is None


# ---------------------------------------------------------
# Tool selection
# ---------------------------------------------------------


def test_skill_planner_requests_job_title():
    state = {
        "intent": "skill_planning",
        "tool_input": {},
    }

    result = select_tool(state)

    assert result["selected_tool"] == "none"
    assert "job role" in result["response"]


def test_skill_planner_requests_candidate_information():
    state = {
        "intent": "skill_planning",
        "tool_input": {"job_title": "Data Analyst"},
    }

    result = select_tool(state)

    assert result["selected_tool"] == "none"
    assert "skills" in result["response"].lower()


def test_skill_planner_selected_when_information_available():
    state = {
        "intent": "skill_planning",
        "tool_input": {
            "job_title": "Data Analyst",
            "candidate_skills": ["Excel", "SQL"],
        },
    }

    assert select_tool(state)["selected_tool"] == "skill_planner"


def test_mock_interview_requests_job_title():
    state = {
        "intent": "mock_interview",
        "tool_input": {},
    }

    result = select_tool(state)

    assert result["selected_tool"] == "none"
    assert "job role" in result["response"].lower()


def test_mock_interview_selected_with_job_title():
    state = {
        "intent": "mock_interview",
        "tool_input": {"job_title": "Python Developer"},
    }

    assert select_tool(state)["selected_tool"] == "mock_interview"


def test_resume_analysis_redirects_to_resume_matcher():
    state = {
        "intent": "resume_analysis",
        "tool_input": {},
    }

    result = select_tool(state)

    assert result["selected_tool"] == "none"
    assert "Resume Matcher" in result["response"]


def test_classification_error_skips_tool_selection():
    state = {
        "error": "Classification failed",
        "intent": "skill_planning",
    }

    assert select_tool(state) == {}


# ---------------------------------------------------------
# Conditional routing
# ---------------------------------------------------------


def test_route_after_classification_handles_error():
    assert route_after_classification({"error": "Failed"}) == "handle_error"


def test_route_after_classification_selects_tool():
    assert route_after_classification({"intent": "skill_planning"}) == "select_tool"


def test_route_after_tool_selection_ends_when_response_exists():
    assert route_after_tool_selection({"response": "Please provide a role"}) == "__end__"


def test_route_after_tool_selection_generates_response_for_no_tool():
    assert route_after_tool_selection({"selected_tool": "none"}) == "generate_response"


def test_route_after_tool_selection_executes_tool():
    assert route_after_tool_selection({"selected_tool": "mock_interview"}) == "execute_tool"


def test_route_after_execution_handles_error():
    assert route_after_execution({"error": "Tool failed"}) == "handle_error"


def test_route_after_execution_generates_response():
    assert route_after_execution({"tool_result": {"total": 0}}) == "generate_response"


# ---------------------------------------------------------
# Mock Interview response formatting
# ---------------------------------------------------------


def test_format_mock_interview_result():
    result = {
        "job_title": "Python Developer",
        "company_name": "Test Technologies",
        "questions": [
            {
                "question": "What are Python decorators?",
                "category": "Technical",
                "difficulty": "Intermediate",
                "hint": "Think about higher-order functions.",
            }
        ],
    }

    response = format_mock_interview_result(result)

    assert "Python Developer" in response
    assert "Test Technologies" in response
    assert "What are Python decorators?" in response
    assert "Intermediate" in response
    assert "higher-order functions" in response


def test_format_mock_interview_result_rejects_empty_questions():
    with pytest.raises(ValueError):
        format_mock_interview_result({
            "job_title": "Python Developer",
            "questions": [],
        })


# ---------------------------------------------------------
# Error handling
# ---------------------------------------------------------


def test_handle_error_does_not_expose_internal_error():
    result = handle_error({
        "error": "Database password or API key failure",
    })

    assert "encountered a problem" in result["response"]
    assert "password" not in result["response"]
    assert "API key" not in result["response"]


# ---------------------------------------------------------
# Skill Planner tool adapter
# ---------------------------------------------------------


@patch("app.agent.tools.generate_skill_plan")
def test_run_skill_planner(mock_service):
    mock_result = Mock()
    mock_result.model_dump.return_value = {
        "job_title": "Data Analyst",
        "skills": ["Python", "SQL"],
    }
    mock_service.return_value = mock_result

    result = run_skill_planner({
        "job_title": "Data Analyst",
        "candidate_skills": ["Excel"],
    })

    assert result["job_title"] == "Data Analyst"
    mock_service.assert_called_once_with(
        job_title="Data Analyst",
        job_description=None,
        candidate_skills=["Excel"],
        experience_level="beginner",
        candidate_background=None,
    )


# ---------------------------------------------------------
# Mock Interview tool adapter
# ---------------------------------------------------------


@patch("app.agent.tools.generate_interview_questions")
def test_run_mock_interview(mock_service):
    mock_result = Mock()
    mock_result.model_dump.return_value = {
        "job_title": "Python Developer",
        "questions": [],
    }
    mock_service.return_value = mock_result

    result = run_mock_interview({
        "job_title": "Python Developer",
    })

    assert result["job_title"] == "Python Developer"

    request = mock_service.call_args.args[0]

    assert request.job_title == "Python Developer"
    assert request.interview_type == "mixed"
    assert request.difficulty == "intermediate"
    assert request.question_count == 10


# ---------------------------------------------------------
# Application Tracker tool adapter
# ---------------------------------------------------------


@patch("app.agent.tools.list_applications")
def test_run_application_query(mock_service):
    mock_service.return_value = []

    result = run_application_query(
        "00000000-0000-0000-0000-000000000001"
    )

    assert result == {
        "applications": [],
        "total": 0,
    }

    mock_service.assert_called_once_with(
        UUID("00000000-0000-0000-0000-000000000001")
    )


def test_run_application_query_rejects_invalid_user_id():
    with pytest.raises(ValueError):
        run_application_query("not-a-valid-uuid")


# ---------------------------------------------------------
# Tool execution
# ---------------------------------------------------------


@patch("app.agent.graph.run_skill_planner")
def test_execute_tool_runs_skill_planner(mock_service):
    mock_service.return_value = {"skills": ["Python"]}

    result = execute_tool({
        "selected_tool": "skill_planner",
        "tool_input": {"job_title": "Data Analyst"},
    })

    assert result["tool_result"] == {"skills": ["Python"]}


@patch("app.agent.graph.run_mock_interview")
def test_execute_tool_runs_mock_interview(mock_service):
    mock_service.return_value = {"questions": []}

    result = execute_tool({
        "selected_tool": "mock_interview",
        "tool_input": {"job_title": "Python Developer"},
    })

    assert result["tool_result"] == {"questions": []}


@patch("app.agent.graph.run_application_query")
def test_execute_tool_runs_application_tracker(mock_service):
    mock_service.return_value = {"applications": [], "total": 0}

    result = execute_tool({
        "selected_tool": "application_tracker",
        "user_id": "test-user",
        "tool_input": {},
    })

    assert result["tool_result"]["total"] == 0
    mock_service.assert_called_once_with("test-user")


@patch("app.agent.graph.run_skill_planner")
def test_execute_tool_captures_service_error(mock_service):
    mock_service.side_effect = RuntimeError("Service unavailable")

    result = execute_tool({
        "selected_tool": "skill_planner",
        "tool_input": {"job_title": "Data Analyst"},
    })

    assert result["error"] == "Service unavailable"


def test_execute_tool_rejects_unsupported_tool():
    result = execute_tool({
        "selected_tool": "unsupported_tool",
        "tool_input": {},
    })

    assert "Unsupported Career Agent tool" in result["error"]

# ---------------------------------------------------------
# Complete LangGraph workflow tests (no real Gemini calls)
# ---------------------------------------------------------


@patch("app.agent.graph.generate_gemini_response")
@patch("app.agent.graph.get_gemini_client")
def test_full_workflow_skill_planning(
    mock_gemini_client,
    mock_generate_response,
):
    from app.agent.graph import run_agent

    mock_decision = AgentDecision(
        intent="skill_planning",
        job_title="Data Analyst",
        candidate_skills=["Excel", "SQL"],
    )

    mock_response = Mock()
    mock_response.text = mock_decision.model_dump_json()

    mock_client = Mock()
    mock_client.models.generate_content.return_value = mock_response
    mock_gemini_client.return_value = mock_client

    with patch(
        "app.agent.graph.run_skill_planner",
        return_value={"job_title": "Data Analyst", "plan": []},
    ):
        mock_generate_response.return_value = (
            "Your Data Analyst learning plan is ready."
        )

        result = run_agent(
            message="Help me become a Data Analyst.",
            user_id="test-user",
        )

    assert result["intent"] == "skill_planning"
    assert result["tool_used"] == "skill_planner"
    assert "learning plan" in result["response"]


def test_full_workflow_mock_interview_followup():
    from app.agent.graph import run_agent

    history = [
        {
            "role": "assistant",
            "content": (
                "Which job role would you like to practise "
                "for in your mock interview?"
            ),
        }
    ]

    mock_questions = {
        "job_title": "Python Developer",
        "questions": [
            {
                "question": "Explain Python decorators.",
                "category": "Technical",
                "difficulty": "Intermediate",
                "hint": "Think about functions.",
            }
        ],
    }

    with patch(
        "app.agent.graph.run_mock_interview",
        return_value=mock_questions,
    ) as mock_service:
        result = run_agent(
            message="Python Developer",
            user_id="test-user",
            conversation_history=history,
        )

    assert result["intent"] == "mock_interview"
    assert result["tool_used"] == "mock_interview"
    assert "Explain Python decorators" in result["response"]

    mock_service.assert_called_once()


def test_full_workflow_missing_mock_interview_role():
    from app.agent.graph import run_agent

    decision = AgentDecision(intent="mock_interview")

    mock_response = Mock()
    mock_response.text = decision.model_dump_json()

    mock_client = Mock()
    mock_client.models.generate_content.return_value = mock_response

    with patch(
        "app.agent.graph.get_gemini_client",
        return_value=mock_client,
    ):
        result = run_agent(
            message="I want to practise for an interview.",
            user_id="test-user",
        )

    assert result["intent"] == "mock_interview"
    assert result["tool_used"] == "none"
    assert "job role" in result["response"].lower()


def test_full_workflow_handles_classification_failure():
    from app.agent.graph import run_agent

    mock_client = Mock()
    mock_client.models.generate_content.side_effect = (
        RuntimeError("Simulated Gemini failure")
    )

    with patch(
        "app.agent.graph.get_gemini_client",
        return_value=mock_client,
    ):
        result = run_agent(
            message="Help me with my career.",
            user_id="test-user",
        )

    assert result["intent"] == "general_query"
    assert "encountered a problem" in result["response"].lower()


def test_full_workflow_handles_tool_failure():
    from app.agent.graph import run_agent

    decision = AgentDecision(
        intent="skill_planning",
        job_title="Data Analyst",
        candidate_skills=["Excel"],
    )

    mock_response = Mock()
    mock_response.text = decision.model_dump_json()

    mock_client = Mock()
    mock_client.models.generate_content.return_value = mock_response

    with (
        patch(
            "app.agent.graph.get_gemini_client",
            return_value=mock_client,
        ),
        patch(
            "app.agent.graph.run_skill_planner",
            side_effect=RuntimeError("Simulated service failure"),
        ),
    ):
        result = run_agent(
            message="Create a Data Analyst learning plan.",
            user_id="test-user",
        )

    assert result["tool_used"] == "skill_planner"
    assert "encountered a problem" in result["response"].lower()
