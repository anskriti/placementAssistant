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
  Code2,
  FolderGit2,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Users,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { DemoBanner } from "@/components/common/DemoBadge";
import { useToast } from "@/components/ui/Toast";
import { DEMO_INTERVIEW_QUESTIONS } from "@/data/mockData";
import { cn, countWords } from "@/lib/utils";
import type { InterviewDifficulty, InterviewType } from "@/types";

const INTERVIEW_TYPES: {
  id: InterviewType;
  label: string;
  description: string;
  icon: typeof Code2;
}[] = [
  {
    id: "technical",
    label: "Technical",
    description: "Core fundamentals, APIs, databases, and design reasoning",
    icon: Code2,
  },
  {
    id: "hr",
    label: "HR & Behavioural",
    description: "Coachability, teamwork, conflict resolution, and motivation",
    icon: Users,
  },
  {
    id: "project",
    label: "Project-Based",
    description: "Architecture clarity, engineering trade-offs, and ownership",
    icon: FolderGit2,
  },
];

const DIFFICULTIES: { id: InterviewDifficulty; label: string; hint: string }[] = [
  { id: "foundational", label: "Foundational", hint: "Campus screening & interns" },
  { id: "intermediate", label: "Intermediate", hint: "Core graduate panels" },
  { id: "advanced", label: "Advanced", hint: "High-bar technical loops" },
];

const ROLE_PRESETS = [
  "Graduate Software Engineer",
  "Frontend Developer",
  "Associate Product Analyst",
  "Data & Automation Trainee",
];

type Phase = "setup" | "session" | "summary";

export function MockInterviewClient() {
  const { toast } = useToast();

  const [phase, setPhase] = useState<Phase>("setup");
  const [selectedType, setSelectedType] = useState<InterviewType>("technical");
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<InterviewDifficulty>("intermediate");
  const [targetRole, setTargetRole] = useState(ROLE_PRESETS[0]);

  const [questionIdx, setQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showHint, setShowHint] = useState(false);

  const sessionQuestions = useMemo(() => {
    const byType = DEMO_INTERVIEW_QUESTIONS.filter((q) => q.type === selectedType);
    // Order so the chosen difficulty appears first while keeping all 3 practice prompts
    return [...byType].sort((a, b) => {
      if (a.difficulty === selectedDifficulty) return -1;
      if (b.difficulty === selectedDifficulty) return 1;
      return 0;
    });
  }, [selectedType, selectedDifficulty]);

  const currentQuestion = sessionQuestions[questionIdx];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] ?? "" : "";
  const answeredCount = sessionQuestions.filter(
    (q) => (answers[q.id] ?? "").trim().length > 0
  ).length;

  const startSession = () => {
    setQuestionIdx(0);
    setShowHint(false);
    setPhase("session");
    toast({
      title: "Practice session started",
      description: `${selectedType.toUpperCase()} track · Sample prompts loaded.`,
      tone: "info",
    });
  };

  const finishSession = () => {
    setPhase("summary");
    toast({
      title: "Sample feedback ready",
      description:
        "Review structured demonstration outlines below. Live AI answer grading connects via Gemini API later.",
      tone: "success",
    });
  };

  const avgScores = useMemo(() => {
    if (!sessionQuestions.length) return { overall: 0, clarity: 0, depth: 0, structure: 0 };
    const total = sessionQuestions.reduce(
      (acc, q) => ({
        overall: acc.overall + q.sampleFeedback.overallScore,
        clarity: acc.clarity + q.sampleFeedback.clarity,
        depth: acc.depth + q.sampleFeedback.depth,
        structure: acc.structure + q.sampleFeedback.structure,
      }),
      { overall: 0, clarity: 0, depth: 0, structure: 0 }
    );
    const n = sessionQuestions.length;
    return {
      overall: Math.round(total.overall / n),
      clarity: Math.round(total.clarity / n),
      depth: Math.round(total.depth / n),
      structure: Math.round(total.structure / n),
    };
  }, [sessionQuestions]);

  const summaryChartData = [
    { dimension: "Clarity", score: avgScores.clarity },
    { dimension: "Depth", score: avgScores.depth },
    { dimension: "Structure", score: avgScores.structure },
  ];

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
            Practise technical, HR, and project-based questions with calm prompts
            and structured demonstration feedback.
          </p>
        </div>
        {phase !== "setup" && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setPhase("setup");
              setShowHint(false);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Change Track
          </Button>
        )}
      </div>

      <DemoBanner
        title="Sample Questions & Feedback"
        description="Questions and post-session feedback outlines are clearly labelled demonstration examples. They do not score your typed text yet; live evaluation will connect to FastAPI + Gemini API."
      />

      <AnimatePresence mode="wait">
        {/* Phase 1: Setup */}
        {phase === "setup" && (
          <motion.div
            key="setup"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
            className="grid gap-5 lg:grid-cols-12"
          >
            <Card className="p-5 sm:p-6 lg:col-span-8 space-y-6">
              <div>
                <h2 className="text-sm font-semibold text-forest">
                  1. Choose Interview Category
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {INTERVIEW_TYPES.map((type) => {
                    const Icon = type.icon;
                    const active = selectedType === type.id;
                    return (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => setSelectedType(type.id)}
                        className={cn(
                          "flex flex-col items-start rounded-2xl border p-4 text-left transition-all cursor-pointer focus-olive",
                          active
                            ? "border-forest bg-forest text-ivory shadow-sm"
                            : "border-olive-border bg-ivory-soft text-ink hover:border-sage hover:bg-eucalyptus-soft/45"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-xl",
                            active ? "bg-ivory/15 text-eucalyptus" : "bg-surface text-forest"
                          )}
                        >
                          <Icon className="h-4.5 w-4.5" />
                        </span>
                        <span className="mt-3 text-sm font-semibold">{type.label}</span>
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
                <h2 className="text-sm font-semibold text-forest">2. Job Role Focus</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {ROLE_PRESETS.map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setTargetRole(role)}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                        targetRole === role
                          ? "bg-forest text-ivory"
                          : "border border-olive-border bg-ivory-soft text-ink-muted hover:text-forest"
                      )}
                    >
                      {role}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  aria-label="Custom target job role"
                  placeholder="Or type a custom target role..."
                  className="mt-3 w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
                />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-forest">3. Starting Difficulty</h2>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                  {DIFFICULTIES.map((diff) => {
                    const active = selectedDifficulty === diff.id;
                    return (
                      <button
                        key={diff.id}
                        type="button"
                        onClick={() => setSelectedDifficulty(diff.id)}
                        className={cn(
                          "rounded-2xl border px-4 py-3 text-left transition-all cursor-pointer focus-olive",
                          active
                            ? "border-sage-dark bg-eucalyptus-soft/85 text-forest"
                            : "border-olive-border bg-ivory-soft text-ink hover:border-sage"
                        )}
                      >
                        <p className="text-sm font-semibold">{diff.label}</p>
                        <p className="mt-0.5 text-[11px] text-ink-muted">{diff.hint}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </Card>

            <Card tone="forest" className="flex flex-col justify-between p-6 lg:col-span-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ivory/12 px-3 py-1 text-[11px] font-medium text-eucalyptus">
                  <Sparkles className="h-3.5 w-3.5" />
                  Session Summary
                </span>
                <h2 className="mt-4 text-xl font-semibold tracking-tight">
                  Ready to rehearse?
                </h2>
                <div className="mt-5 space-y-3 border-t border-ivory/15 pt-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-ivory/70">Track</span>
                    <span className="font-medium capitalize">{selectedType}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-ivory/70">Role</span>
                    <span className="truncate font-medium">{targetRole || "General"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ivory/70">Difficulty</span>
                    <span className="font-medium capitalize">{selectedDifficulty}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ivory/70">Prompts</span>
                    <span className="font-medium">{sessionQuestions.length} questions</span>
                  </div>
                </div>
              </div>

              <Button
                size="lg"
                onClick={startSession}
                className="mt-8 w-full justify-center rounded-2xl border-ivory bg-ivory text-forest hover:bg-eucalyptus-soft"
              >
                <Play className="h-4 w-4" />
                Start Interview
              </Button>
            </Card>
          </motion.div>
        )}

        {/* Phase 2: Active Session */}
        {phase === "session" && currentQuestion && (
          <motion.div
            key="session"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mx-auto max-w-4xl space-y-5"
          >
            {/* Progress bar */}
            <Card className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-forest">
                  Question {questionIdx + 1} of {sessionQuestions.length} ·{" "}
                  <span className="capitalize text-sage-dark">{selectedType}</span>
                </span>
                <span className="text-ink-muted tabular-nums">
                  {answeredCount} of {sessionQuestions.length} drafts written
                </span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-olive-pale">
                <motion.div
                  animate={{
                    width: `${((questionIdx + 1) / sessionQuestions.length) * 100}%`,
                  }}
                  transition={{ duration: 0.4 }}
                  className="h-full rounded-full bg-forest"
                />
              </div>
            </Card>

            {/* Question Card */}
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
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-eucalyptus-soft px-3 py-1 text-[11px] font-medium text-forest">
                        {currentQuestion.focusTag}
                      </span>
                      <span className="rounded-full border border-olive-border bg-ivory-soft px-2.5 py-1 text-[11px] font-medium capitalize text-ink-muted">
                        {currentQuestion.difficulty}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowHint((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E0D3BC] bg-bronze-soft px-3 py-1 text-[11px] font-medium text-bronze-dark transition-colors hover:bg-bronze/20 cursor-pointer"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      {showHint ? "Hide Hint" : "Show Hint"}
                    </button>
                  </div>

                  <h2 className="mt-5 text-xl font-semibold leading-snug tracking-tight text-forest sm:text-2xl">
                    {currentQuestion.prompt}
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
                          <strong className="font-semibold text-forest">Coach hint:</strong>{" "}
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
                      <span>Your response draft</span>
                      <span className="text-ink-muted tabular-nums">
                        {countWords(currentAnswer)} words
                      </span>
                    </label>
                    <textarea
                      id="interview-answer"
                      value={currentAnswer}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [currentQuestion.id]: e.target.value,
                        }))
                      }
                      rows={6}
                      placeholder="Structure your answer clearly (e.g. context, reasoning, trade-offs, outcome)..."
                      className="w-full resize-y rounded-2xl border border-olive-border bg-ivory-soft p-4 text-sm leading-relaxed text-ink placeholder:text-ink-subtle focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
                    />
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-olive-border/75 pt-5">
                    <Button
                      variant="outline"
                      disabled={questionIdx === 0}
                      onClick={() => {
                        setQuestionIdx((i) => Math.max(0, i - 1));
                        setShowHint(false);
                      }}
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Previous
                    </Button>

                    {questionIdx < sessionQuestions.length - 1 ? (
                      <Button
                        onClick={() => {
                          setQuestionIdx((i) => i + 1);
                          setShowHint(false);
                        }}
                      >
                        Next Question
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button variant="primary" onClick={finishSession}>
                        <CheckCircle2 className="h-4 w-4" />
                        View Sample Feedback
                      </Button>
                    )}
                  </div>
                </Card>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}

        {/* Phase 3: Summary */}
        {phase === "summary" && (
          <motion.div
            key="summary"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="grid gap-5 lg:grid-cols-12">
              <Card className="flex flex-col items-center justify-center p-6 text-center lg:col-span-4">
                <span className="inline-flex items-center gap-1 rounded-full bg-bronze-soft px-2.5 py-0.5 text-[10px] font-medium text-bronze-dark">
                  <Sparkles className="h-3 w-3" />
                  Sample Performance Summary
                </span>
                <div className="my-5">
                  <ProgressRing
                    value={avgScores.overall}
                    size={136}
                    strokeWidth={11}
                    label={`${avgScores.overall}`}
                    sublabel="Sample / 100"
                  />
                </div>
                <p className="text-sm font-semibold text-forest capitalize">
                  {selectedType} Track · {targetRole}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  You drafted {answeredCount} of {sessionQuestions.length} responses in this
                  practice walkthrough.
                </p>
              </Card>

              <Card className="p-6 lg:col-span-8">
                <h2 className="text-base font-semibold text-forest">
                  Illustrative Rubric Breakdown
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Demonstration averages showing how Clarity, Depth, and Structure feedback
                  will be visualised once AI evaluation is connected.
                </p>
                <div className="mt-4 h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summaryChartData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
                      <CartesianGrid stroke="#E2E5D8" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="dimension" tick={{ fill: "#788178", fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fill: "#788178", fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#FFFFFF",
                          border: "1px solid #CFD4C0",
                          borderRadius: "12px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="score" fill="#263C32" radius={[12, 12, 0, 0]} maxBarSize={64} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>

            {/* Per question feedback */}
            <div className="space-y-4">
              {sessionQuestions.map((q, idx) => {
                const userDraft = answers[q.id]?.trim();
                return (
                  <Card key={q.id} className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-[0.09em] text-sage-dark">
                        Question {idx + 1} · {q.focusTag}
                      </span>
                      <span className="rounded-full bg-eucalyptus-soft px-2.5 py-0.5 text-xs font-semibold text-forest tabular-nums">
                        Sample Score: {q.sampleFeedback.overallScore}/100
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-semibold text-forest">{q.prompt}</h3>

                    <div className="mt-4 rounded-2xl border border-olive-border bg-ivory-soft p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                        Your Draft
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink">
                        {userDraft || "No draft entered during this walkthrough."}
                      </p>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-[#C4DACB] bg-status-found-bg/60 p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-status-found">
                          Sample Strengths
                        </p>
                        <ul className="mt-2 space-y-1.5 text-xs text-ink">
                          {q.sampleFeedback.strengths.map((s) => (
                            <li key={s} className="flex items-start gap-2">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-found" />
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-2xl border border-[#E0D3BC] bg-bronze-soft/65 p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-bronze-dark">
                          Sample Improvement Areas
                        </p>
                        <ul className="mt-2 space-y-1.5 text-xs text-ink">
                          {q.sampleFeedback.improvements.map((s) => (
                            <li key={s} className="flex items-start gap-2">
                              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bronze-dark" />
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <p className="mt-3 rounded-xl bg-eucalyptus-soft/55 px-3.5 py-2.5 text-xs text-forest">
                      <strong className="font-semibold">Suggested Answer Outline:</strong>{" "}
                      {q.sampleFeedback.suggestedOutline}
                    </p>
                  </Card>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
