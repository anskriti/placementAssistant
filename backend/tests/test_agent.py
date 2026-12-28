
"""Manual Gemini integration test for the Career Agent.

Run explicitly with: python -m tests.test_agent
This file can also be collected by pytest without making an API call.
"""


def main():
    from app.agent.graph import run_agent

    result = run_agent(
        message="I want to become a data analyst. I know Excel and basic SQL.",
        user_id="00000000-0000-0000-0000-000000000000",
    )

    print("\n========== AGENT RESULT ==========")
    print("Intent:", result["intent"])
    print("Tool:", result["tool_used"])
    print("Response:\n", result["response"])


if __name__ == "__main__":
    main()
