
/**
 * Central API service configuration and typed client for FastAPI.
 */

import { supabase } from "@/lib/supabase";

import type {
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
): Promise<T> {
  if (!API_CONFIG.baseUrl) {
    throw new ApiClientError(
      "Backend API is not configured. Please check your .env.local file.",
      503,
      "BACKEND_NOT_CONFIGURED"
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    API_CONFIG.timeoutMs
  );

  try {
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) {
      throw new ApiClientError(
        "Unable to retrieve your login session. Please sign in again.",
        401,
        "AUTH_SESSION_ERROR"
      );
    }

    const headers: Record<string, string> = {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...(options.headers as Record<string, string> | undefined),
    };

    if (session?.access_token) {
      headers.Authorization = `Bearer ${session.access_token}`;
    }

    const response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      ...options,
      signal: controller.signal,
      headers,
    });

    if (!response.ok) {
      let errorMessage = "Request failed.";

      try {
        const errorData = await response.json();
        errorMessage =
          errorData.detail ||
          errorData.message ||
          errorMessage;
      } catch {
        // Keep the default error message.
      }

      throw new ApiClientError(
        errorMessage,
        response.status,
        "HTTP_ERROR"
      );
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }

    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiClientError(
        "The request timed out. Please try again.",
        408,
        "REQUEST_TIMEOUT"
      );
    }

    throw new ApiClientError(
      error instanceof Error
        ? error.message
        : "Unable to connect to the backend.",
      503,
      "NETWORK_ERROR"
    );
  } finally {
    clearTimeout(timeout);
  }
}

/* Resume Matcher */

export const resumeService = {
  analyzeMatch: async <T>(payload: {
    file: File;
    jobTitle: string;
    companyName: string;
    jobDescription: string;
  }): Promise<T> => {
    const formData = new FormData();

    formData.append("file", payload.file);
    formData.append("job_title", payload.jobTitle);
    formData.append("company_name", payload.companyName);
    formData.append("job_description", payload.jobDescription);

    return request<T>("/api/v1/resume/match", {
      method: "POST",
      body: formData,
    });
  },
};

/* Mock Interview */

export const interviewService = {
  generateQuestions: async (payload: {
    type: InterviewType;
    role: string;
    difficulty: InterviewDifficulty;
    resumeSummaryId?: string;
  }) =>
    request<InterviewQuestion[]>(
      "/api/v1/interviews/questions",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),

  evaluateSession: async (payload: {
    sessionId: string;
    responses: { questionId: string; answer: string }[];
  }) =>
    request<InterviewSessionSummary>(
      "/api/v1/interviews/evaluate",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),
};

/* Smart Skill Planner */

export const skillPlannerService = {
  getSkillGaps: async () =>
    request<SkillGapItem[]>("/api/v1/skills/gaps"),

  getWeeklyPlan: async () =>
    request<WeeklyPlanTask[]>("/api/v1/skills/plan"),

  updateTaskStatus: async (taskId: string, completed: boolean) =>
    request<WeeklyPlanTask>(
      `/api/v1/skills/plan/${taskId}`,
      {
        method: "PATCH",
        body: JSON.stringify({ completed }),
      }
    ),
};

/* Application Tracker */

export const applicationsService = {
  list: async () =>
    request<JobApplication[]>("/api/v1/applications"),

  create: async (payload: CreateApplicationPayload) =>
    request<JobApplication>(
      "/api/v1/applications",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),

  update: async (
    id: string,
    payload: Partial<CreateApplicationPayload>
  ) =>
    request<JobApplication>(
      `/api/v1/applications/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    ),

  remove: async (id: string) =>
    request<{ deleted: boolean }>(
      `/api/v1/applications/${id}`,
      {
        method: "DELETE",
      }
    ),
};

/* Health */

export type BackendHealthStatus = {
  status: string;
  application: string;
  version: string;
  message: string;
};

export const healthService = {
  check: async () =>
    request<BackendHealthStatus>("/api/v1/health"),
};

/* Google Calendar */

export type GoogleCalendarStatus = {
  connected: boolean;
  google_email: string | null;
  connected_at: string | null;
};

export type CalendarSyncResult = {
  status: "synced" | "partial" | "skipped" | "failed";
  synced_count: number;
  message: string;
};

export const calendarService = {
  getStatus: async () =>
    request<GoogleCalendarStatus>("/api/v1/calendar"),

  getConnectUrl: async () =>
    request<{ authorization_url: string }>(
      "/api/v1/calendar/connect"
    ),

  sync: async () =>
    request<CalendarSyncResult>(
      "/api/v1/calendar/sync",
      {
        method: "POST",
      }
    ),

  disconnect: async () =>
    request<{ disconnected: boolean }>(
      "/api/v1/calendar",
      {
        method: "DELETE",
      }
    ),
};

