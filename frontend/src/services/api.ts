/**
 * Central API service configuration & typed client for future FastAPI integration.
 *
 * Planned backend stack:
 * - Python 3.12 + FastAPI + Pydantic
 * - Gemini API (behind abstraction layer)
 * - Supabase PostgreSQL + SQLAlchemy
 * - PyMuPDF / python-docx resume parsing
 *
 * Set NEXT_PUBLIC_API_BASE_URL in .env.local when connecting to the live backend.
 * In frontend demonstration mode (default when no backend URL is configured),
 * UI modules explicitly use labelled local sample data rather than fabricating API calls.
 */

import type {
  ApiResponse,
  CreateApplicationPayload,
  InterviewDifficulty,
  InterviewQuestion,
  InterviewSessionSummary,
  InterviewType,
  JobApplication,
  ResumeAnalysisResult,
  SkillGapItem,
  WeeklyPlanTask,
} from "@/types";

export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? "",
  timeoutMs: 25000,
  isBackendConfigured: Boolean(process.env.NEXT_PUBLIC_API_BASE_URL),
} as const;

export class ApiClientError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = "API_ERROR") {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  if (!API_CONFIG.baseUrl) {
    throw new ApiClientError(
      "Backend API is not configured. Running in frontend demonstration mode.",
      503,
      "BACKEND_NOT_CONFIGURED"
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_CONFIG.timeoutMs);

  try {
    const response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        ...(options.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Request failed");
      throw new ApiClientError(errorText, response.status, "HTTP_ERROR");
    }

    return (await response.json()) as ApiResponse<T>;
  } finally {
    clearTimeout(timeout);
  }
}

/* -------------------------------------------------------------------------- */
/* Planned Endpoint Contracts (ready for FastAPI wiring)                      */
/* -------------------------------------------------------------------------- */

export const resumeService = {
  analyze: async (payload: {
    file: File;
    jobDescription: string;
    targetRole?: string;
  }) => {
    const formData = new FormData();
    formData.append("resume", payload.file);
    formData.append("job_description", payload.jobDescription);
    if (payload.targetRole) formData.append("target_role", payload.targetRole);
    return request<ResumeAnalysisResult>("/api/v1/resume/analyze", {
      method: "POST",
      body: formData,
    });
  },
};

export const interviewService = {
  generateQuestions: async (payload: {
    type: InterviewType;
    role: string;
    difficulty: InterviewDifficulty;
    resumeSummaryId?: string;
  }) =>
    request<InterviewQuestion[]>("/api/v1/interviews/questions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  evaluateSession: async (payload: {
    sessionId: string;
    responses: { questionId: string; answer: string }[];
  }) =>
    request<InterviewSessionSummary>("/api/v1/interviews/evaluate", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export const skillPlannerService = {
  getSkillGaps: async () => request<SkillGapItem[]>("/api/v1/skills/gaps"),
  getWeeklyPlan: async () => request<WeeklyPlanTask[]>("/api/v1/skills/plan"),
  updateTaskStatus: async (taskId: string, completed: boolean) =>
    request<WeeklyPlanTask>(`/api/v1/skills/plan/${taskId}`, {
      method: "PATCH",
      body: JSON.stringify({ completed }),
    }),
};

export const applicationsService = {
  list: async () => request<JobApplication[]>("/api/v1/applications"),
  create: async (payload: CreateApplicationPayload) =>
    request<JobApplication>("/api/v1/applications", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: async (id: string, payload: Partial<CreateApplicationPayload>) =>
    request<JobApplication>(`/api/v1/applications/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  remove: async (id: string) =>
    request<{ deleted: boolean }>(`/api/v1/applications/${id}`, {
      method: "DELETE",
    }),
};
