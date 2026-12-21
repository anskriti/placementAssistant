export type ApiResponse<T> = {
  data: T;
  message?: string;
  isDemoData: boolean;
  timestamp: string;
};

export type ApiError = {
  code: string;
  message: string;
  details?: Record<string, string>;
};

export interface StudentProfile {
  id: string;
  name: string;
  initials: string;
  email: string;
  college: string;
  degree: string;
  branch: string;
  graduationYear: number;
  targetRoles: string[];
  cgpa: string;
}

/* -------------------------------------------------------------------------- */
/* Module 1: Resume–JD Matcher                                                 */
/* -------------------------------------------------------------------------- */

export type SkillMatchStatus = "found" | "partial" | "missing";

export type SkillCategory = "required" | "preferred";

export interface ResumeSkillMatch {
  id: string;
  skill: string;
  category: SkillCategory;
  status: SkillMatchStatus;
  confidence: number; // 0-100
  evidence?: string;
  resumeSection?: string;
  suggestion: string;
}

export interface ResumeAnalysisResult {
  id: string;
  fileName: string;
  fileSizeLabel: string;
  targetRole: string;
  companyHint: string;
  overallScore: number;
  requiredMatchRate: number;
  preferredMatchRate: number;
  keywordCoverage: number;
  formattingScore: number;
  summary: string;
  skills: ResumeSkillMatch[];
  strengths: string[];
  improvements: {
    id: string;
    title: string;
    detail: string;
    priority: "high" | "medium" | "low";
    section: string;
  }[];
  isDemo: boolean;
}

/* -------------------------------------------------------------------------- */
/* Module 2: AI Mock Interview Coach                                           */
/* -------------------------------------------------------------------------- */

export type InterviewType = "technical" | "hr" | "project";

export type InterviewDifficulty = "foundational" | "intermediate" | "advanced";

export interface InterviewQuestion {
  id: string;
  type: InterviewType;
  difficulty: InterviewDifficulty;
  prompt: string;
  focusTag: string;
  hint: string;
  sampleFeedback: {
    overallScore: number;
    clarity: number;
    depth: number;
    structure: number;
    strengths: string[];
    improvements: string[];
    suggestedOutline: string;
  };
}

export interface InterviewResponseEntry {
  questionId: string;
  answer: string;
  submittedAt: string;
  wordCount: number;
}

export interface InterviewSessionSummary {
  sessionId: string;
  role: string;
  type: InterviewType;
  difficulty: InterviewDifficulty;
  averageScore: number;
  clarityAvg: number;
  depthAvg: number;
  structureAvg: number;
  topStrengths: string[];
  growthAreas: string[];
  isDemo: boolean;
}

/* -------------------------------------------------------------------------- */
/* Module 3: Smart Skill Gap Planner                                           */
/* -------------------------------------------------------------------------- */

export type SkillPriority = "high" | "medium" | "low";

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  format: "Course" | "Documentation" | "Practice" | "Video" | "Article";
  duration: string;
  url: string;
}

export interface SkillGapItem {
  id: string;
  name: string;
  domain: string;
  priority: SkillPriority;
  currentLevel: number; // 0-100
  targetLevel: number; // 0-100
  estimatedHours: number;
  reason: string;
  resources: LearningResource[];
  exercise: string;
}

export interface WeeklyPlanTask {
  id: string;
  week: number;
  weekTitle: string;
  title: string;
  skillTag: string;
  type: "study" | "practice" | "project" | "review";
  estimatedTime: string;
  completed: boolean;
  notes: string;
}

export interface ProjectRecommendation {
  id: string;
  title: string;
  difficulty: "Beginner" | "Intermediate" | "Stretch";
  duration: string;
  skillsCovered: string[];
  description: string;
  outcome: string;
}

/* -------------------------------------------------------------------------- */
/* Module 4: Job Application Tracker                                           */
/* -------------------------------------------------------------------------- */

export type ApplicationStatus =
  | "interested"
  | "applied"
  | "assessment"
  | "interview"
  | "offered"
  | "rejected";

export interface ApplicationEvent {
  id: string;
  date: string;
  label: string;
  status: ApplicationStatus;
}

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  location: string;
  workMode: "On-site" | "Hybrid" | "Remote";
  compensation?: string;
  source: string;
  appliedDate: string;
  deadline: string;
  interviewDate?: string;
  followUpDate?: string;
  status: ApplicationStatus;
  notes: string;
  history: ApplicationEvent[];
}

export interface CreateApplicationPayload {
  company: string;
  role: string;
  location: string;
  workMode: "On-site" | "Hybrid" | "Remote";
  compensation?: string;
  source: string;
  appliedDate: string;
  deadline: string;
  interviewDate?: string;
  followUpDate?: string;
  status: ApplicationStatus;
  notes: string;
}
