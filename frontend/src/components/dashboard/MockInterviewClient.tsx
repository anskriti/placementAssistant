
"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  Upload,
  Users,
  Code2,
  FolderGit2,
} from "lucide-react";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { useToast } from "@/components/ui/Toast";
import { cn, countWords } from "@/lib/utils";
import type { InterviewDifficulty } from "@/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type InterviewType = "technical" | "hr" | "project" | "mixed";

type InterviewQuestion = {
  id: string;
  question: string;
  category: string;
  focus_area: string;
  difficulty: InterviewDifficulty;
  hint: string;
};

type AnswerEvaluation = {
  overall_score: number;
  relevance: number;
  accuracy: number;
  clarity: number;
  strengths: string[];
  improvements: string[];
  suggested_answer_outline: string;
  feedback: string;
};

type FinalEvaluation = {
  overall_score: number;
  average_relevance: number;
  average_accuracy: number;
  average_clarity: number;
  strengths: string[];
  improvement_areas: string[];
  recommendations: string[];
  overall_feedback: string;
};

type Phase = "setup" | "session" | "summary";

const INTERVIEW_TYPES: {
  id: InterviewType;
  label: string;
  description: string;
  icon: typeof Code2;
}[] = [
  {
    id: "technical",
    label: "Technical",
    description: "Job-related knowledge, tools, and practical skills",
    icon: Code2,
  },
  {
    id: "hr",
    label: "HR & Behavioural",
    description: "Communication, teamwork, and workplace situations",
    icon: Users,
  },
  {
    id: "project",
    label: "Project-Based",
    description: "Practical work, responsibilities, and problem-solving",
    icon: FolderGit2,
  },
  {
    id: "mixed",
    label: "Mixed",
    description: "A balanced professional interview",
    icon: Sparkles,
  },
];

const DIFFICULTIES: {
  id: InterviewDifficulty;
  label: string;
  hint: string;
}[] = [
  {
    id: "foundational",
    label: "Foundational",
    hint: "Entry-level and fresher roles",
  },
  {
    id: "intermediate",
    label: "Intermediate",
    hint: "Graduate and experienced roles",
  },
  {
    id: "advanced",
    label: "Advanced",
    hint: "Senior and specialist roles",
  },
];

const ROLE_OPTIONS = [
  "Graduate Software Engineer",
  "Software Developer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Analyst",
  "Data Scientist",
  "AI Engineer",
  "Machine Learning Engineer",
  "Product Analyst",
  "Business Analyst",
  "HR Executive",
  "Recruiter",
  "Marketing Executive",
  "Digital Marketing Specialist",
  "Sales Executive",
  "Financial Analyst",
  "Accountant",
  "Operations Executive",
  "Customer Support Executive",
  "Teacher",
  "Research Assistant",
  "Laboratory Technician",
  "Project Coordinator",
  "Other",
];

async function getErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json();
    return data.detail || data.message || "Something went wrong.";
  } catch {
    return "Unable to communicate with the server.";
  }
}

export function MockInterviewClient() {
  const { toast } = useToast();

  const [phase, setPhase] = useState<Phase>("setup");

  const [selectedType, setSelectedType] =
    useState<InterviewType>("mixed");

  const [selectedDifficulty, setSelectedDifficulty] =
    useState<InterviewDifficulty>("intermediate");

  const [targetRole, setTargetRole] = useState(
    "Graduate Software Engineer"
  );

  const [companyName, setCompanyName] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [questionCount, setQuestionCount] = useState("10");
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [evaluations, setEvaluations] = useState<
    Record<string, AnswerEvaluation>
  >({});

  const [finalEvaluation, setFinalEvaluation] =
    useState<FinalEvaluation | null>(null);

  const [showHint, setShowHint] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);

  const currentQuestion = questions[questionIdx];
  const currentAnswer = currentQuestion
    ? answers[currentQuestion.id] ?? ""
    : "";

  const answeredCount = questions.filter(
    (question) => (answers[question.id] ?? "").trim().length > 0
  ).length;

  const averageScores = useMemo(() => {
    const results = Object.values(evaluations);

    if (!results.length) {
      return {
        overall: 0,
        relevance: 0,
        accuracy: 0,
        clarity: 0,
      };
    }

    const total = results.reduce(
      (acc, item) => ({
        overall: acc.overall + item.overall_score,
        relevance: acc.relevance + item.relevance,
        accuracy: acc.accuracy + item.accuracy,
        clarity: acc.clarity + item.clarity,
      }),
      {
        overall: 0,
        relevance: 0,
        accuracy: 0,
        clarity: 0,
      }
    );

    return {
      overall: Math.round(total.overall / results.length),
      relevance: Math.round(total.relevance / results.length),
      accuracy: Math.round(total.accuracy / results.length),
      clarity: Math.round(total.clarity / results.length),
    };
  }, [evaluations]);

  const summaryChartData = [
    { dimension: "Relevance", score: averageScores.relevance },
    { dimension: "Accuracy", score: averageScores.accuracy },
    { dimension: "Clarity", score: averageScores.clarity },
  ];

  const startSession = async () => {
    if (targetRole.trim().length < 2) {
      toast({
        title: "Job role required",
        description: "Enter the job role you want to practise for.",
        tone: "error",
      });
      return;
    }

    if (targetRole.trim().toLowerCase() === "other") {
      toast({
        title: "Specify your job role",
        description: "Replace Other with the actual job title.",
        tone: "error",
      });
      return;
    }

    setIsGenerating(true);

    try {
      const formData = new FormData();

      formData.append("job_title", targetRole.trim());
      formData.append("company_name", companyName.trim());
      formData.append("job_description", jobDescription.trim());
      formData.append("interview_type", selectedType);
      formData.append("difficulty", selectedDifficulty);
      formData.append("question_count", questionCount);

      if (resumeFile) {
        formData.append("resume_file", resumeFile);
      }

      const response = await fetch(
        `${API_BASE_URL}/api/v1/mock-interview/generate`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();

      if (!Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error("The AI did not generate any interview questions.");
      }

      setQuestions(data.questions);
      setQuestionIdx(0);
      setAnswers({});
      setEvaluations({});
      setFinalEvaluation(null);
      setShowHint(false);
      setPhase("session");

      toast({
        title: "Interview questions generated",
        description: `${data.questions.length} questions generated for ${targetRole}.`,
        tone: "success",
      });
    } catch (error) {
      toast({
        title: "Unable to start interview",
        description:
          error instanceof Error
            ? error.message
            : "Please check whether the backend is running.",
        tone: "error",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const finishSession = async () => {
    const unanswered = questions.filter(
      (question) => !(answers[question.id] ?? "").trim()
    );

    if (unanswered.length > 0) {
      toast({
        title: "Some answers are missing",
        description: `Please answer all questions. ${unanswered.length} question(s) remain unanswered.`,
        tone: "error",
      });
      return;
    }

    setIsEvaluating(true);

    try {
      const answerResults: Record<string, AnswerEvaluation> = {};

      // Evaluate each answer using the individual evaluation endpoint.
      for (const question of questions) {
        const response = await fetch(
          `${API_BASE_URL}/api/v1/mock-interview/evaluate-answer`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              job_title: targetRole.trim(),
              job_description: jobDescription.trim() || null,
              question: question.question,
              answer: answers[question.id],
              difficulty: selectedDifficulty,
            }),
          }
        );

        if (!response.ok) {
          throw new Error(await getErrorMessage(response));
        }

        answerResults[question.id] = await response.json();
        setEvaluations({ ...answerResults });
      }

      // Generate the overall interview report.
      const sessionResponse = await fetch(
        `${API_BASE_URL}/api/v1/mock-interview/evaluate-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            job_title: targetRole.trim(),
            job_description: jobDescription.trim() || null,
            answers: questions.map((question) => ({
              question_id: question.id,
              question: question.question,
              answer: answers[question.id],
            })),
          }),
        }
      );

      if (!sessionResponse.ok) {
        throw new Error(await getErrorMessage(sessionResponse));
      }

      const report: FinalEvaluation = await sessionResponse.json();

      setEvaluations(answerResults);
      setFinalEvaluation(report);
      setPhase("summary");

      toast({
        title: "Interview evaluation complete",
        description: "Your AI-generated performance report is ready.",
        tone: "success",
      });
    } catch (error) {
      toast({
        title: "Evaluation could not be completed",
        description:
          error instanceof Error
            ? error.message
            : "Please try again.",
        tone: "error",
      });
    } finally {
      setIsEvaluating(false);
    }
  };

  const resetInterview = () => {
    setPhase("setup");
    setQuestions([]);
    setAnswers({});
    setEvaluations({});
    setFinalEvaluation(null);
    setQuestionIdx(0);
    setShowHint(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-sage-dark">
            Module 02 · Interview Practice
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-forest sm:text-3xl">
            AI Mock Interview Coach
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Practise for real job opportunities with AI-generated questions
            and personalised interview feedback.
          </p>
        </div>

        {phase !== "setup" && (
          <Button
            variant="outline"
            size="sm"
            disabled={isEvaluating}
            onClick={resetInterview}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Interview
          </Button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {phase === "setup" && (
          <motion.div
            key="setup"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
            className="grid gap-5 lg:grid-cols-12"
          >
            <Card className="space-y-6 p-5 sm:p-6 lg:col-span-8">
              <div>
                <h2 className="text-sm font-semibold text-forest">
                  1. Choose Interview Category
                </h2>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {INTERVIEW_TYPES.map((type) => {
                    const Icon = type.icon;
                    const active = selectedType === type.id;

                    return (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => setSelectedType(type.id)}
                        className={cn(
                          "flex cursor-pointer flex-col items-start rounded-2xl border p-4 text-left transition-all focus-olive",
                          active
                            ? "border-forest bg-forest text-ivory shadow-sm"
                            : "border-olive-border bg-ivory-soft text-ink hover:border-sage"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-xl",
                            active
                              ? "bg-ivory/15 text-eucalyptus"
                              : "bg-surface text-forest"
                          )}
                        >
                          <Icon className="h-4.5 w-4.5" />
                        </span>

                        <span className="mt-3 text-sm font-semibold">
                          {type.label}
                        </span>

                        <span
                          className={cn(
                            "mt-1 text-xs leading-relaxed",
                            active ? "text-ivory/80" : "text-ink-muted"
                          )}
                        >
                          {type.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-forest">
                  2. Select Job Role
                </h2>

                <input
                  list="karmakhetra-job-roles"
                  value={targetRole}
                  onChange={(event) => setTargetRole(event.target.value)}
                  placeholder="Search or enter a job role..."
                  className="mt-3 w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
                />

                <datalist id="karmakhetra-job-roles">
                  {ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role} />
                  ))}
                </datalist>

                <p className="mt-2 text-xs text-ink-muted">
                  Search the suggestions or enter any job title manually.
                  All professional sectors are supported.
                </p>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-forest">
                  3. Job Opportunity Details
                </h2>

                <div className="mt-3 space-y-3">
                  <div>
                    <label
                      htmlFor="interview-company"
                      className="mb-1.5 block text-xs font-medium text-forest"
                    >
                      Company name <span className="text-ink-muted">(optional)</span>
                    </label>

                    <input
                      id="interview-company"
                      value={companyName}
                      onChange={(event) => setCompanyName(event.target.value)}
                      placeholder="e.g. TCS, Deloitte, Infosys"
                      className="w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="interview-jd"
                      className="mb-1.5 block text-xs font-medium text-forest"
                    >
                      Job description{" "}
                      <span className="text-ink-muted">(recommended)</span>
                    </label>

                    <textarea
                      id="interview-jd"
                      value={jobDescription}
                      onChange={(event) => setJobDescription(event.target.value)}
                      rows={5}
                      placeholder="Paste the job description, responsibilities, required skills, and qualifications here..."
                      className="w-full resize-y rounded-xl border border-olive-border bg-ivory-soft p-3.5 text-sm leading-relaxed text-ink placeholder:text-ink-subtle focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
                    />
                    <p className="mt-1.5 text-xs text-ink-muted">
                      Providing the job description helps generate more
                      relevant, job-specific questions.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-forest">
                  4. Upload Resume{" "}
                  <span className="font-normal text-ink-muted">(optional)</span>
                </h2>

                <label
                  htmlFor="interview-resume"
                  className="mt-3 flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-olive-border bg-ivory-soft p-4 transition-colors hover:border-sage"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-eucalyptus-soft text-forest">
                    <Upload className="h-4.5 w-4.5" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-forest">
                      {resumeFile ? resumeFile.name : "Choose your resume"}
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-muted">
                      PDF or DOCX · Maximum 5 MB
                    </span>
                  </span>
                </label>

                <input
                  id="interview-resume"
                  type="file"
                  accept=".pdf,.docx"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;

                    if (!file) {
                      setResumeFile(null);
                      return;
                    }

                    const validExtension = /\.(pdf|docx)$/i.test(file.name);
                    const validSize = file.size <= 5 * 1024 * 1024;

                    if (!validExtension || !validSize) {
                      toast({
                        title: "Invalid resume file",
                        description:
                          "Choose a PDF or DOCX file up to 5 MB.",
                        tone: "error",
                      });
                      event.target.value = "";
                      setResumeFile(null);
                      return;
                    }

                    setResumeFile(file);
                  }}
                />

                {resumeFile && (
                  <button
                    type="button"
                    onClick={() => setResumeFile(null)}
                    className="mt-2 text-xs font-medium text-bronze-dark hover:underline"
                  >
                    Remove uploaded resume
                  </button>
                )}
              </div>

              <div>
                <h2 className="text-sm font-semibold text-forest">
                  5. Starting Difficulty
                </h2>

                <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                  {DIFFICULTIES.map((diff) => {
                    const active = selectedDifficulty === diff.id;

                    return (
                      <button
                        key={diff.id}
                        type="button"
                        onClick={() => setSelectedDifficulty(diff.id)}
                        className={cn(
                          "cursor-pointer rounded-2xl border px-4 py-3 text-left transition-all focus-olive",
                          active
                            ? "border-sage-dark bg-eucalyptus-soft/85 text-forest"
                            : "border-olive-border bg-ivory-soft text-ink hover:border-sage"
                        )}
                      >
                        <p className="text-sm font-semibold">{diff.label}</p>
                        <p className="mt-0.5 text-[11px] text-ink-muted">
                          {diff.hint}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-forest">
                  6. Number of Questions
                </h2>

                <select
                  value={questionCount}
                  onChange={(event) => setQuestionCount(event.target.value)}
                  className="mt-3 w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2.5 text-sm text-ink focus:border-sage focus:outline-none focus:ring-2 focus:ring-eucalyptus sm:w-48"
                >
                  {[5, 10, 15, 20, 25, 30].map((count) => (
                    <option key={count} value={count}>
                      {count} questions
                    </option>
                  ))}
                </select>
              </div>
            </Card>

            <Card
              tone="forest"
              className="flex flex-col justify-between p-6 lg:col-span-4"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ivory/12 px-3 py-1 text-[11px] font-medium text-eucalyptus">
                  <Sparkles className="h-3.5 w-3.5" />
                  Session Summary
                </span>

                <h2 className="mt-4 text-xl font-semibold tracking-tight">
                  Ready to rehearse?
                </h2>

                <div className="mt-5 space-y-3 border-t border-ivory/15 pt-4 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-ivory/70">Track</span>
                    <span className="font-medium capitalize">
                      {selectedType}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-ivory/70">Role</span>
                    <span className="max-w-[60%] truncate text-right font-medium">
                      {targetRole || "Not selected"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-ivory/70">Difficulty</span>
                    <span className="font-medium capitalize">
                      {selectedDifficulty}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-ivory/70">Questions</span>
                    <span className="font-medium">{questionCount}</span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-ivory/70">Resume</span>
                    <span className="font-medium">
                      {resumeFile ? "Attached" : "Not attached"}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                size="lg"
                disabled={isGenerating}
                onClick={startSession}
                className="mt-8 w-full justify-center rounded-2xl border-ivory bg-ivory text-forest hover:bg-eucalyptus-soft"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating Questions...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    Generate Interview
                  </>
                )}
              </Button>
            </Card>
          </motion.div>
        )}

        {phase === "session" && currentQuestion && (
          <motion.div
            key="session"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mx-auto max-w-4xl space-y-5"
          >
            <Card className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-forest">
                  Question {questionIdx + 1} of {questions.length}
                  <span className="text-sage-dark">
                    {" "}· {selectedType.toUpperCase()}
                  </span>
                </span>

                <span className="text-ink-muted tabular-nums">
                  {answeredCount} of {questions.length} answered
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-olive-pale">
                <motion.div
                  animate={{
                    width: `${((questionIdx + 1) / questions.length) * 100}%`,
                  }}
                  transition={{ duration: 0.4 }}
                  className="h-full rounded-full bg-forest"
                />
              </div>
            </Card>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-eucalyptus-soft px-3 py-1 text-[11px] font-medium text-forest">
                        {currentQuestion.focus_area}
                      </span>

                      <span className="rounded-full border border-olive-border bg-ivory-soft px-2.5 py-1 text-[11px] font-medium capitalize text-ink-muted">
                        {currentQuestion.difficulty}
                      </span>

                      <span className="rounded-full border border-olive-border px-2.5 py-1 text-[11px] font-medium capitalize text-ink-muted">
                        {currentQuestion.category}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowHint((prev) => !prev)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E0D3BC] bg-bronze-soft px-3 py-1 text-[11px] font-medium text-bronze-dark transition-colors hover:bg-bronze/20"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      {showHint ? "Hide Hint" : "Show Hint"}
                    </button>
                  </div>

                  <h2 className="mt-5 text-xl font-semibold leading-snug tracking-tight text-forest sm:text-2xl">
                    {currentQuestion.question}
                  </h2>

                  <AnimatePresence>
                    {showHint && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <p className="mt-4 rounded-2xl border border-[#E0D3BC] bg-bronze-soft/75 px-4 py-3 text-xs leading-relaxed text-bronze-dark">
                          <strong className="font-semibold text-forest">
                            Coach hint:
                          </strong>{" "}
                          {currentQuestion.hint}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="mt-6">
                    <label
                      htmlFor="interview-answer"
                      className="mb-2 flex items-center justify-between text-xs font-medium text-forest"
                    >
                      <span>Your answer</span>
                      <span className="text-ink-muted tabular-nums">
                        {countWords(currentAnswer)} words
                      </span>
                    </label>

                    <textarea
                      id="interview-answer"
                      value={currentAnswer}
                      onChange={(event) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [currentQuestion.id]: event.target.value,
                        }))
                      }
                      rows={7}
                      placeholder="Write your answer clearly. Include relevant examples, your approach, and the outcome where appropriate..."
                      className="w-full resize-y rounded-2xl border border-olive-border bg-ivory-soft p-4 text-sm leading-relaxed text-ink placeholder:text-ink-subtle focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
                    />
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-olive-border/75 pt-5">
                    <Button
                      variant="outline"
                      disabled={questionIdx === 0 || isEvaluating}
                      onClick={() => {
                        setQuestionIdx((index) => Math.max(0, index - 1));
                        setShowHint(false);
                      }}
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Previous
                    </Button>

                    {questionIdx < questions.length - 1 ? (
                      <Button
                        onClick={() => {
                          if (!currentAnswer.trim()) {
                            toast({
                              title: "Answer required",
                              description: "Write your answer before continuing.",
                              tone: "error",
                            });
                            return;
                          }

                          setQuestionIdx((index) => index + 1);
                          setShowHint(false);
                        }}
                      >
                        Next Question
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        disabled={isEvaluating}
                        onClick={finishSession}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Evaluate My Interview
                      </Button>
                    )}
                  </div>
                </Card>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}

        {phase === "summary" && finalEvaluation && (
          <motion.div
            key="summary"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="grid gap-5 lg:grid-cols-12">
              <Card className="flex flex-col items-center justify-center p-6 text-center lg:col-span-4">
                <span className="inline-flex items-center gap-1 rounded-full bg-eucalyptus-soft px-2.5 py-0.5 text-[10px] font-medium text-forest">
                  <Sparkles className="h-3 w-3" />
                  AI Interview Report
                </span>

                <div className="my-5">
                  <ProgressRing
                    value={finalEvaluation.overall_score}
                    size={136}
                    strokeWidth={11}
                    label={`${finalEvaluation.overall_score}`}
                    sublabel="Overall / 100"
                  />
                </div>

                <p className="text-sm font-semibold text-forest">
                  {targetRole}
                </p>

                <p className="mt-1 text-xs text-ink-muted">
                  {questions.length} questions evaluated
                </p>
              </Card>

              <Card className="p-6 lg:col-span-8">
                <h2 className="text-base font-semibold text-forest">
                  Performance Breakdown
                </h2>

                <p className="mt-0.5 text-xs text-ink-muted">
                  Your average scores across individual answer evaluations.
                </p>

                <div className="mt-4 h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={summaryChartData}
                      margin={{ top: 10, right: 12, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid
                        stroke="#E2E5D8"
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="dimension"
                        tick={{ fill: "#788178", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fill: "#788178", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#FFFFFF",
                          border: "1px solid #CFD4C0",
                          borderRadius: "12px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar
                        dataKey="score"
                        fill="#263C32"
                        radius={[12, 12, 0, 0]}
                        maxBarSize={64}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  {[
                    {
                      label: "Relevance",
                      value: finalEvaluation.average_relevance,
                    },
                    {
                      label: "Accuracy",
                      value: finalEvaluation.average_accuracy,
                    },
                    {
                      label: "Clarity",
                      value: finalEvaluation.average_clarity,
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl bg-ivory-soft p-3"
                    >
                      <p className="text-lg font-semibold text-forest">
                        {item.value}
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <Card className="p-5 sm:p-6">
              <h2 className="text-base font-semibold text-forest">
                Overall Interview Feedback
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink">
                {finalEvaluation.overall_feedback}
              </p>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              <Card className="p-5">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-forest">
                  <CheckCircle2 className="h-4 w-4 text-status-found" />
                  Strengths
                </h2>

                <ul className="mt-3 space-y-2">
                  {finalEvaluation.strengths.map((item, index) => (
                    <li
                      key={`${index}-${item}`}
                      className="flex items-start gap-2 text-xs leading-relaxed text-ink"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-found" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>

              <Card className="p-5">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-forest">
                  <Sparkles className="h-4 w-4 text-bronze-dark" />
                  Improvement Areas
                </h2>

                <ul className="mt-3 space-y-2">
                  {finalEvaluation.improvement_areas.map((item, index) => (
                    <li
                      key={`${index}-${item}`}
                      className="flex items-start gap-2 text-xs leading-relaxed text-ink"
                    >
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-bronze-dark" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            <Card className="p-5 sm:p-6">
              <h2 className="text-base font-semibold text-forest">
                Recommendations
              </h2>

              <ol className="mt-3 space-y-3">
                {finalEvaluation.recommendations.map((item, index) => (
                  <li
                    key={`${index}-${item}`}
                    className="flex items-start gap-3 text-xs leading-relaxed text-ink"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-eucalyptus-soft text-[11px] font-semibold text-forest">
                      {index + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ol>
            </Card>

            <div>
              <h2 className="mb-4 text-base font-semibold text-forest">
                Individual Question Evaluations
              </h2>

              <div className="space-y-4">
                {questions.map((question, index) => {
                  const evaluation = evaluations[question.id];

                  return (
                    <Card key={question.id} className="p-5 sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-[0.09em] text-sage-dark">
                          Question {index + 1} · {question.focus_area}
                        </span>

                        {evaluation && (
                          <span className="rounded-full bg-eucalyptus-soft px-2.5 py-1 text-xs font-semibold text-forest tabular-nums">
                            Score: {evaluation.overall_score}/100
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2 text-base font-semibold text-forest">
                        {question.question}
                      </h3>

                      <div className="mt-4 rounded-2xl border border-olive-border bg-ivory-soft p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                          Your Answer
                        </p>
                        <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-ink">
                          {answers[question.id]}
                        </p>
                      </div>

                      {evaluation && (
                        <>
                          <div className="mt-4 grid grid-cols-3 gap-2">
                            {[
                              {
                                label: "Relevance",
                                value: evaluation.relevance,
                              },
                              {
                                label: "Accuracy",
                                value: evaluation.accuracy,
                              },
                              {
                                label: "Clarity",
                                value: evaluation.clarity,
                              },
                            ].map((item) => (
                              <div
                                key={item.label}
                                className="rounded-xl bg-ivory-soft p-3 text-center"
                              >
                                <p className="text-lg font-semibold text-forest">
                                  {item.value}
                                </p>
                                <p className="text-[11px] text-ink-muted">
                                  {item.label}
                                </p>
                              </div>
                            ))}
                          </div>

                          <p className="mt-4 text-xs leading-relaxed text-ink">
                            {evaluation.feedback}
                          </p>

                          <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            <div className="rounded-2xl border border-[#C4DACB] bg-status-found-bg/60 p-4">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-status-found">
                                Strengths
                              </p>

                              <ul className="mt-2 space-y-1.5 text-xs text-ink">
                                {evaluation.strengths.map((item) => (
                                  <li key={item}>• {item}</li>
                                ))}
                              </ul>
                            </div>

                            <div className="rounded-2xl border border-[#E0D3BC] bg-bronze-soft/65 p-4">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-bronze-dark">
                                Improvements
                              </p>

                              <ul className="mt-2 space-y-1.5 text-xs text-ink">
                                {evaluation.improvements.map((item) => (
                                  <li key={item}>• {item}</li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <p className="mt-3 rounded-xl bg-eucalyptus-soft/55 px-3.5 py-2.5 text-xs leading-relaxed text-forest">
                            <strong className="font-semibold">
                              Suggested Answer Outline:
                            </strong>{" "}
                            {evaluation.suggested_answer_outline}
                          </p>
                        </>
                      )}
                    </Card>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end">
              <Button onClick={resetInterview}>
                <RotateCcw className="h-4 w-4" />
                Start Another Interview
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isEvaluating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest/45 p-5 backdrop-blur-sm">
          <Card className="w-full max-w-sm p-7 text-center shadow-xl">
            <Loader2 className="mx-auto h-9 w-9 animate-spin text-forest" />
            <h2 className="mt-4 text-lg font-semibold text-forest">
              Evaluating Your Interview
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Gemini is reviewing your answers and preparing your performance
              report. This may take a little time.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
