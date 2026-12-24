
"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Check,
  Clock,
  ExternalLink,
  FileText,
  FolderKanban,
  Sparkles,
  Target,
  Upload,
  X,
} from "lucide-react";

import { Card } from "@/components/ui/Card";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { useToast } from "@/components/ui/Toast";
import { cn, PRIORITY_META } from "@/lib/utils";
import type { SkillPriority } from "@/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type InputMethod = "resume" | "manual" | "both";
type TaskType = "study" | "practice" | "project" | "review";

interface ApiResource {
  title: string;
  provider: string;
  format: string;
  duration: string;
  search_query: string;
}

interface ApiSkillGap {
  name: string;
  domain: string;
  priority: SkillPriority;
  current_level: string;
  target_level: string;
  reason: string;
  estimated_hours: number;
  exercise: string;
  resources: ApiResource[];
}

interface ApiTask {
  id: string;
  title: string;
  type: TaskType;
  estimated_time: string;
  notes: string;
  skill_tag: string;
}

interface ApiWeek {
  week: number;
  week_title: string;
  tasks: ApiTask[];
}

interface ApiProject {
  title: string;
  description: string;
  difficulty: string;
  duration: string;
  skills_covered: string[];
  outcome: string;
}

interface SkillPlannerResult {
  target_role: string;
  overall_summary: string;
  candidate_strengths: string[];
  skill_gaps: ApiSkillGap[];
  weekly_plan: ApiWeek[];
  mini_projects: ApiProject[];
  estimated_total_hours: number;
  recommended_duration_weeks: number;
  input_method: InputMethod;
  resume_filename: string | null;
  detected_skills: string[];
}

interface PlannerTask extends ApiTask {
  week: number;
  weekTitle: string;
  estimatedTime: string;
  skillTag: string;
  completed: boolean;
}

const TASK_TYPE_STYLE: Record<TaskType, string> = {
  study: "bg-eucalyptus-soft text-forest",
  practice: "bg-bronze-soft text-bronze-dark",
  project: "bg-[#DCE7DF] text-forest",
  review: "bg-ivory-deep text-ink",
};

function levelToPercentage(level: string): number {
  const value = level.toLowerCase();

  if (value.includes("expert")) return 100;
  if (value.includes("advanced")) return 85;
  if (value.includes("intermediate")) return 60;
  if (value.includes("beginner")) return 25;
  if (value.includes("basic")) return 20;

  return 15;
}

function formatLevel(level: string): string {
  return level.charAt(0).toUpperCase() + level.slice(1);
}

export function SkillPlannerClient() {
  const { toast } = useToast();

  const [inputMethod, setInputMethod] =
    useState<InputMethod>("both");

  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("beginner");
  const [manualSkills, setManualSkills] = useState("");
  const [candidateBackground, setCandidateBackground] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<SkillPlannerResult | null>(null);
  const [tasks, setTasks] = useState<PlannerTask[]>([]);

  const [priorityFilter, setPriorityFilter] =
    useState<"all" | SkillPriority>("all");

  const [activeWeek, setActiveWeek] =
    useState<number | "all">("all");

  const handleFileChange = (file?: File) => {
    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["pdf", "docx"].includes(extension || "")) {
      toast({
        title: "Unsupported file",
        description: "Please upload a PDF or DOCX resume.",
        tone: "error",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Resume size must not exceed 5 MB.",
        tone: "error",
      });
      return;
    }

    setResumeFile(file);
  };

  const generatePlan = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!jobTitle.trim()) {
      toast({
        title: "Target job required",
        description: "Enter the job role you want to prepare for.",
        tone: "error",
      });
      return;
    }

    if (
      (inputMethod === "resume" || inputMethod === "both") &&
      !resumeFile
    ) {
      toast({
        title: "Resume required",
        description: "Please upload your resume.",
        tone: "error",
      });
      return;
    }

    if (
      (inputMethod === "manual" || inputMethod === "both") &&
      !manualSkills.trim() &&
      !candidateBackground.trim()
    ) {
      toast({
        title: "Candidate information required",
        description: "Enter your skills or background information.",
        tone: "error",
      });
      return;
    }

    const formData = new FormData();

    formData.append("job_title", jobTitle.trim());
    formData.append("job_description", jobDescription);
    formData.append("experience_level", experienceLevel);
    formData.append("manual_skills", manualSkills);
    formData.append("candidate_background", candidateBackground);

    if (resumeFile) {
      formData.append("file", resumeFile);
    }

    setLoading(true);
    setPlan(null);
    setTasks([]);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/skill-planner/analyze`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const detail =
          typeof data.detail === "string"
            ? data.detail
            : "Unable to generate your skill plan.";

        throw new Error(detail);
      }

      const result = data as SkillPlannerResult;

      setPlan(result);

      const mappedTasks: PlannerTask[] =
        result.weekly_plan.flatMap((week) =>
          week.tasks.map((task) => ({
            ...task,
            week: week.week,
            weekTitle: week.week_title,
            estimatedTime: task.estimated_time,
            skillTag: task.skill_tag,
            completed: false,
          }))
        );

      setTasks(mappedTasks);
      setPriorityFilter("all");
      setActiveWeek("all");

      toast({
        title: "Skill plan generated!",
        description: `Your roadmap for ${result.target_role} is ready.`,
        tone: "success",
      });
    } catch (error) {
      toast({
        title: "Unable to generate plan",
        description:
          error instanceof Error
            ? error.message
            : "Please try again later.",
        tone: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = (id: string) => {
    setTasks((previous) => {
      const next = previous.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      );

      const updated = next.find((task) => task.id === id);

      if (updated) {
        toast({
          title: updated.completed
            ? "Task marked completed"
            : "Task reopened",
          description: updated.title,
          tone: updated.completed ? "success" : "info",
        });
      }

      return next;
    });
  };

  const completedCount = tasks.filter(
    (task) => task.completed
  ).length;

  const completionPct = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;

  const filteredGaps = useMemo(
    () =>
      plan?.skill_gaps.filter((gap) =>
        priorityFilter === "all"
          ? true
          : gap.priority === priorityFilter
      ) ?? [],
    [plan, priorityFilter]
  );

  const weekGroups = useMemo(() => {
    if (!plan) return [];

    return plan.weekly_plan
      .filter(
        (week) =>
          activeWeek === "all" || week.week === activeWeek
      )
      .map((week) => ({
        week: week.week,
        title: week.week_title,
        items: tasks.filter((task) => task.week === week.week),
      }));
  }, [plan, tasks, activeWeek]);

  const totalGapHours =
    plan?.skill_gaps.reduce(
      (sum, gap) => sum + gap.estimated_hours,
      0
    ) ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-sage-dark">
          Module 03 · Growth Roadmap
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-forest sm:text-3xl">
          Smart Skill Gap Planner
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Discover your skill gaps and build a practical learning
          roadmap for your target career.
        </p>
      </div>

      {/* Input Form */}
      <Card className="p-5 sm:p-6">
        <div className="mb-5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-sage-dark" />
            <h2 className="text-base font-semibold text-forest">
              Create Your Personalised Roadmap
            </h2>
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            Tell us about your background and the job you want.
          </p>
        </div>

        <form onSubmit={generatePlan} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-forest">
                Target Job Role *
              </label>
              <input
                value={jobTitle}
                onChange={(event) => setJobTitle(event.target.value)}
                placeholder="e.g. Data Analyst, HR Executive, Accountant"
                required
                className="w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-3 text-sm text-forest outline-none transition focus:border-sage"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-forest">
                Current Experience Level
              </label>
              <select
                value={experienceLevel}
                onChange={(event) =>
                  setExperienceLevel(event.target.value)
                }
                className="w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-3 text-sm text-forest outline-none focus:border-sage"
              >
                <option value="beginner">Beginner / Fresher</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="experienced">Experienced</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-forest">
              Job Description
              <span className="ml-1 font-normal text-ink-muted">
                (Optional)
              </span>
            </label>
            <textarea
              value={jobDescription}
              onChange={(event) =>
                setJobDescription(event.target.value)
              }
              rows={3}
              placeholder="Paste the job description here. If you leave this blank, AI will use common expectations for your target role."
              className="w-full resize-y rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-3 text-sm text-forest outline-none focus:border-sage"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-forest">
              How would you like to provide your information?
            </label>

            <div className="grid gap-2 sm:grid-cols-3">
              {(
                [
                  ["resume", "Resume Upload"],
                  ["manual", "Manual Entry"],
                  ["both", "Both"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setInputMethod(value)}
                  className={cn(
                    "rounded-xl border px-3 py-3 text-sm font-medium transition cursor-pointer",
                    inputMethod === value
                      ? "border-forest bg-eucalyptus-soft text-forest"
                      : "border-olive-border bg-ivory-soft text-ink-muted hover:border-sage"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {(inputMethod === "resume" || inputMethod === "both") && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-forest">
                Upload Resume *
              </label>

              <div className="rounded-xl border border-dashed border-sage bg-ivory-soft p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Upload className="h-5 w-5 text-sage-dark" />
                    <div>
                      <p className="text-sm font-medium text-forest">
                        PDF or DOCX resume
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        Maximum file size: 5 MB
                      </p>
                    </div>
                  </div>

                  <label className="cursor-pointer rounded-lg border border-olive-border bg-surface px-3 py-2 text-xs font-medium text-forest hover:border-sage">
                    Choose File
                    <input
                      type="file"
                      accept=".pdf,.docx"
                      className="hidden"
                      onChange={(event) =>
                        handleFileChange(event.target.files?.[0])
                      }
                    />
                  </label>
                </div>

                {resumeFile && (
                  <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-eucalyptus-soft px-3 py-2">
                    <span className="flex min-w-0 items-center gap-2 text-xs text-forest">
                      <FileText className="h-4 w-4 shrink-0" />
                      <span className="truncate">{resumeFile.name}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setResumeFile(null)}
                      className="text-ink-muted hover:text-forest"
                      aria-label="Remove resume"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {(inputMethod === "manual" || inputMethod === "both") && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-forest">
                Your Skills
                <span className="ml-1 font-normal text-ink-muted">
                  {inputMethod === "both" ? "(Optional)" : "*"}
                </span>
              </label>
              <textarea
                value={manualSkills}
                onChange={(event) =>
                  setManualSkills(event.target.value)
                }
                rows={3}
                placeholder="Enter your skills separated by commas. For example: Excel, SQL, Communication, Financial Analysis"
                className="w-full resize-y rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-3 text-sm text-forest outline-none focus:border-sage"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-forest">
              Additional Background
              <span className="ml-1 font-normal text-ink-muted">
                (Optional)
              </span>
            </label>
            <textarea
              value={candidateBackground}
              onChange={(event) =>
                setCandidateBackground(event.target.value)
              }
              rows={2}
              placeholder="Mention your education, projects, previous experience or career background."
              className="w-full resize-y rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-3 text-sm text-forest outline-none focus:border-sage"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-ivory transition hover:bg-forest/90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <Sparkles className="h-4 w-4" />
            {loading ? "Generating Your Roadmap..." : "Generate Skill Plan"}
          </button>

          {loading && (
            <p className="text-xs text-ink-muted">
              AI is analysing your profile and preparing your
              personalised roadmap. This may take a little while.
            </p>
          )}
        </form>
      </Card>

      {/* Empty State */}
      {!plan && !loading && (
        <Card className="flex flex-col items-center justify-center px-5 py-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-eucalyptus-soft text-forest">
            <Target className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-base font-semibold text-forest">
            Your learning roadmap starts here
          </h2>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-ink-muted">
            Submit your details above to discover your skill gaps,
            recommended learning resources, weekly tasks and practical
            projects.
          </p>
        </Card>
      )}

      {/* Generated Results */}
      {plan && (
        <>
          {/* Summary Hero */}
          <div className="grid gap-4 lg:grid-cols-12">
            <Card
              tone="forest"
              className="flex flex-col items-center justify-between gap-6 p-6 sm:flex-row lg:col-span-7"
            >
              <div className="text-center sm:text-left">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ivory/12 px-3 py-1 text-[11px] font-medium text-eucalyptus">
                  <Sparkles className="h-3.5 w-3.5" />
                  {plan.recommended_duration_weeks}-Week Learning Roadmap
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl">
                  {completedCount} of {tasks.length} milestones complete
                </h2>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-ivory/80 sm:text-sm">
                  {plan.overall_summary}
                </p>
              </div>

              <ProgressRing
                value={completionPct}
                size={118}
                strokeWidth={10}
                color="#B9C8B5"
                trackColor="rgba(255,255,255,0.16)"
                label={`${completionPct}%`}
                sublabel="Done"
                className="shrink-0 [&_span]:text-ivory"
              />
            </Card>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
              <Card className="flex flex-col justify-between p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-eucalyptus-soft text-forest">
                  <Target className="h-5 w-5" />
                </span>
                <div className="mt-4">
                  <p className="text-2xl font-semibold text-forest tabular-nums">
                    {plan.skill_gaps.length}
                  </p>
                  <p className="text-xs font-medium text-forest">
                    Identified Skill Gaps
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">
                    {plan.skill_gaps.filter((gap) => gap.priority === "high").length}{" "}
                    high priority focus areas
                  </p>
                </div>
              </Card>

              <Card className="flex flex-col justify-between p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-bronze-soft text-bronze-dark">
                  <Clock className="h-5 w-5" />
                </span>
                <div className="mt-4">
                  <p className="text-2xl font-semibold text-forest tabular-nums">
                    {plan.estimated_total_hours} hrs
                  </p>
                  <p className="text-xs font-medium text-forest">
                    Estimated Learning Effort
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">
                    Across {plan.recommended_duration_weeks} weeks
                  </p>
                </div>
              </Card>
            </div>
          </div>

          {/* Candidate Strengths */}
          {plan.candidate_strengths.length > 0 && (
            <Card className="p-5 sm:p-6">
              <h2 className="text-base font-semibold text-forest">
                Your Existing Strengths
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {plan.candidate_strengths.map((strength) => (
                  <span
                    key={strength}
                    className="rounded-full border border-eucalyptus bg-eucalyptus-soft px-3 py-1.5 text-xs font-medium text-forest"
                  >
                    <Check className="mr-1 inline h-3.5 w-3.5" />
                    {strength}
                  </span>
                ))}
              </div>
            </Card>
          )}

          {/* Detected Skills */}
          {plan.detected_skills.length > 0 && (
            <Card className="p-5 sm:p-6">
              <h2 className="text-base font-semibold text-forest">
                Skills Identified From Your Profile
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {plan.detected_skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg bg-ivory-soft px-3 py-1.5 text-xs font-medium text-forest"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </Card>
          )}

          {/* Weekly Learning Plan */}
          <Card className="p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-forest">
                  Weekly Learning Plan
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Click any task to toggle its completion status.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveWeek("all")}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer",
                    activeWeek === "all"
                      ? "bg-forest text-ivory"
                      : "border border-olive-border bg-ivory-soft text-ink-muted"
                  )}
                >
                  All Weeks
                </button>

                {plan.weekly_plan.map((week) => (
                  <button
                    key={week.week}
                    type="button"
                    onClick={() => setActiveWeek(week.week)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer",
                      activeWeek === week.week
                        ? "bg-forest text-ivory"
                        : "border border-olive-border bg-ivory-soft text-ink-muted"
                    )}
                  >
                    Week {week.week}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 space-y-5">
              {weekGroups.map((group) => {
                const done = group.items.filter(
                  (task) => task.completed
                ).length;

                const percentage = group.items.length
                  ? Math.round((done / group.items.length) * 100)
                  : 0;

                return (
                  <div
                    key={group.week}
                    className="rounded-2xl border border-olive-border/80 bg-ivory-soft p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-sage-dark">
                          Week {String(group.week).padStart(2, "0")}
                        </p>
                        <h3 className="text-sm font-semibold text-forest">
                          {group.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-olive-pale sm:block">
                          <motion.div
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 0.45 }}
                            className="h-full rounded-full bg-forest"
                          />
                        </div>
                        <span className="text-xs font-semibold text-forest tabular-nums">
                          {done}/{group.items.length} done
                        </span>
                      </div>
                    </div>

                    <div className="mt-3.5 space-y-2.5">
                      {group.items.map((task) => (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => toggleTask(task.id)}
                          className={cn(
                            "group flex w-full items-start gap-3.5 rounded-2xl border p-3.5 text-left transition-all cursor-pointer",
                            task.completed
                              ? "border-eucalyptus bg-eucalyptus-soft/45"
                              : "border-olive-border/80 bg-surface hover:border-sage"
                          )}
                        >
                          <span
                            className={cn(
                              "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                              task.completed
                                ? "border-forest bg-forest text-ivory"
                                : "border-sage/70 bg-ivory-soft group-hover:border-forest"
                            )}
                          >
                            {task.completed && (
                              <Check className="h-3.5 w-3.5" />
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span
                                className={cn(
                                  "text-sm font-medium",
                                  task.completed
                                    ? "text-ink-muted line-through"
                                    : "text-forest"
                                )}
                              >
                                {task.title}
                              </span>

                              <div className="flex items-center gap-1.5">
                                <span
                                  className={cn(
                                    "rounded-full px-2 py-0.5 text-[10px] font-medium capitalize",
                                    TASK_TYPE_STYLE[task.type]
                                  )}
                                >
                                  {task.type}
                                </span>
                                <span className="text-[11px] text-ink-muted">
                                  {task.estimatedTime}
                                </span>
                              </div>
                            </div>

                            <p className="mt-1 text-xs text-ink-muted">
                              {task.notes}
                            </p>
                            <span className="mt-1.5 inline-block text-[10px] font-medium text-sage-dark">
                              Skill: {task.skillTag}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Skill Gap Cards */}
          <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-forest">
                  Identified Skill Gaps &amp; Resources
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Your current level, target level and practical exercises.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(["all", "high", "medium", "low"] as const).map(
                  (key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPriorityFilter(key)}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-xs font-medium capitalize transition cursor-pointer",
                        priorityFilter === key
                          ? "bg-forest text-ivory"
                          : "border border-olive-border bg-surface text-ink-muted"
                      )}
                    >
                      {key === "all" ? "All Priorities" : key}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {filteredGaps.map((gap) => {
                const meta = PRIORITY_META[gap.priority];
                const current = levelToPercentage(gap.current_level);
                const target = levelToPercentage(gap.target_level);

                return (
                  <Card
                    key={gap.name}
                    className="flex flex-col justify-between p-5 sm:p-6"
                    hoverable
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-medium uppercase tracking-[0.09em] text-sage-dark">
                            {gap.domain}
                          </p>
                          <h3 className="mt-0.5 text-base font-semibold text-forest">
                            {gap.name}
                          </h3>
                        </div>

                        <span
                          className={cn(
                            "shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-medium",
                            meta.badgeClass
                          )}
                        >
                          {meta.label}
                        </span>
                      </div>

                      <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
                        {gap.reason}
                      </p>

                      <div className="mt-4">
                        <div className="flex justify-between gap-2 text-[11px]">
                          <span className="text-ink-muted">
                            Current:{" "}
                            <strong className="text-forest">
                              {formatLevel(gap.current_level)}
                            </strong>
                          </span>
                          <span className="text-ink-muted">
                            Target:{" "}
                            <strong className="text-sage-dark">
                              {formatLevel(gap.target_level)}
                            </strong>
                            {" · "}
                            {gap.estimated_hours} hrs
                          </span>
                        </div>

                        <div className="relative mt-1.5 h-2 w-full overflow-hidden rounded-full bg-olive-pale">
                          <div
                            className="absolute inset-y-0 left-0 rounded-full bg-eucalyptus"
                            style={{ width: `${target}%` }}
                          />
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${current}%` }}
                            transition={{
                              duration: 0.75,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="relative h-full rounded-full bg-forest"
                          />
                        </div>
                      </div>

                      <div className="mt-4 rounded-2xl border border-olive-border/80 bg-ivory-soft p-3.5">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.09em] text-sage-dark">
                          Practical Exercise
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-ink">
                          {gap.exercise}
                        </p>
                      </div>
                    </div>

                    {gap.resources.length > 0 && (
                      <div className="mt-4 border-t border-olive-border/75 pt-3.5">
                        <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-forest">
                          <BookOpen className="h-3.5 w-3.5 text-sage-dark" />
                          Recommended Resources
                        </p>

                        <div className="space-y-1.5">
                          {gap.resources.map((resource) => (
                            <a
                              key={`${resource.title}-${resource.provider}`}
                              href={`https://www.google.com/search?q=${encodeURIComponent(resource.search_query)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between gap-2 rounded-xl border border-olive-border/65 bg-ivory-soft px-3 py-2 text-xs text-forest transition-colors hover:border-sage hover:bg-eucalyptus-soft/50"
                            >
                              <div className="min-w-0">
                                <p className="truncate font-medium">
                                  {resource.title}
                                </p>
                                <p className="text-[10px] text-ink-muted">
                                  {resource.provider} · {resource.format} ·{" "}
                                  {resource.duration}
                                </p>
                              </div>
                              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-sage-dark" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>

            {filteredGaps.length === 0 && (
              <p className="rounded-xl border border-olive-border bg-ivory-soft p-5 text-center text-xs text-ink-muted">
                No skill gaps were found for this priority.
              </p>
            )}
          </section>

          {/* Mini Projects */}
          {plan.mini_projects.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <FolderKanban className="h-5 w-5 text-sage-dark" />
                <h2 className="text-lg font-semibold tracking-tight text-forest">
                  Recommended Mini-Projects
                </h2>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {plan.mini_projects.map((project) => (
                  <Card
                    key={project.title}
                    tone="olive"
                    className="flex flex-col justify-between p-5"
                    hoverable
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full border border-olive-border bg-surface px-2.5 py-0.5 text-[10px] font-medium text-forest">
                          {project.difficulty}
                        </span>
                        <span className="text-[11px] text-ink-muted">
                          {project.duration}
                        </span>
                      </div>

                      <h3 className="mt-3 text-sm font-semibold text-forest">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-ink/80">
                        {project.description}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {project.skills_covered.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md bg-surface/80 px-2 py-0.5 text-[10px] font-medium text-sage-dark"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <p className="mt-4 border-t border-olive-border/80 pt-3 text-[11px] leading-relaxed text-forest">
                      <strong>Outcome:</strong> {project.outcome}
                    </p>
                  </Card>
                ))}
              </div>
            </section>
          )}

          <p className="text-center text-[11px] text-ink-muted">
            Roadmap generated for {plan.target_role}
            {plan.resume_filename
              ? ` · Resume: ${plan.resume_filename}`
              : ""}
          </p>
        </>
      )}
    </div>
  );
}
