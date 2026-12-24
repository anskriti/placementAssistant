
"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  FileUp,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { useToast } from "@/components/ui/Toast";
import {
  cn,
  countWords,
  formatFileSize,
  SKILL_MATCH_META,
} from "@/lib/utils";

import type { SkillMatchStatus } from "@/types";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".pdf", ".docx"];

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type FilterKey = "all" | SkillMatchStatus;

interface ApiSkill {
  skill: string;
  status: string;
  evidence: string | null;
  explanation: string | null;
}

interface ApiRequirement {
  skill: string;
  importance: string;
}

interface ApiJobDescription {
  job_title: string;
  company_name: string | null;
  summary: string | null;
  requirements: ApiRequirement[];
  responsibilities: string[];
}

interface ApiMatchResult {
  job_title: string;
  company_name: string | null;
  match_score: number;
  matched_skills: ApiSkill[];
  partially_matched_skills: ApiSkill[];
  missing_skills: ApiSkill[];
  strengths: string[];
  improvement_suggestions: string[];
  overall_assessment: string | null;
}

interface ApiResponse {
  filename: string;
  file_type: string;
  job_description: ApiJobDescription;
  match_result: ApiMatchResult;
  message: string;
}

interface DisplaySkill {
  id: string;
  skill: string;
  status: SkillMatchStatus;
  category: string;
  resumeSection: string;
  confidence: number;
  evidence: string | null;
  suggestion: string;
}

interface DisplayResult {
  fileName: string;
  fileSizeLabel: string;
  targetRole: string;
  companyName: string;
  overallScore: number;
  summary: string;
  skills: DisplaySkill[];
  strengths: string[];
  improvements: string[];
  responsibilities: string[];
}

function mapSkillStatus(status: string): SkillMatchStatus {
  switch (status.toLowerCase()) {
    case "found":
      return "found";
    case "partially demonstrated":
      return "partial";
    default:
      return "missing";
  }
}

function mapApiResponse(
  data: ApiResponse,
  file: File
): DisplayResult {
  const allSkills: DisplaySkill[] = [
    ...data.match_result.matched_skills.map((skill) => ({
      id: `found-${skill.skill}`,
      skill: skill.skill,
      status: "found" as const,
      category: "Job requirement",
      resumeSection: "Resume evidence",
      confidence: 100,
      evidence: skill.evidence,
      suggestion: skill.explanation || "This requirement is supported by your resume.",
    })),

    ...data.match_result.partially_matched_skills.map((skill) => ({
      id: `partial-${skill.skill}`,
      skill: skill.skill,
      status: "partial" as const,
      category: "Job requirement",
      resumeSection: "Related evidence",
      confidence: 50,
      evidence: skill.evidence,
      suggestion: skill.explanation || "Add clearer evidence of this skill to your resume.",
    })),

    ...data.match_result.missing_skills.map((skill) => ({
      id: `missing-${skill.skill}`,
      skill: skill.skill,
      status: "missing" as const,
      category: "Job requirement",
      resumeSection: "Not demonstrated",
      confidence: 0,
      evidence: null,
      suggestion: skill.explanation || "No supporting evidence was found in your resume.",
    })),
  ];

  return {
    fileName: file.name,
    fileSizeLabel: formatFileSize(file.size),
    targetRole: data.job_description.job_title,
    companyName: data.job_description.company_name || "",
    overallScore: data.match_result.match_score,
    summary:
      data.match_result.overall_assessment ||
      data.job_description.summary ||
      "Your resume has been compared against the supplied job description.",
    skills: allSkills,
    strengths: data.match_result.strengths,
    improvements: data.match_result.improvement_suggestions,
    responsibilities: data.job_description.responsibilities,
  };
}

export function ResumeMatcherClient() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const [targetRole, setTargetRole] = useState("");

  const [companyName, setCompanyName] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  const [jdError, setJdError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<DisplayResult | null>(null);
  const [statusFilter, setStatusFilter] = useState<FilterKey>("all");

  const validateAndAttachFile = (file: File | undefined) => {
    if (!file) return;

    const lower = file.name.toLowerCase();

    const validExt = ALLOWED_EXTENSIONS.some((ext) =>
      lower.endsWith(ext)
    );

    if (!validExt) {
      setFileError(
        "Please upload a PDF (.pdf) or Word (.docx) resume file."
      );
      setSelectedFile(null);
      return;
    }

    if (file.size === 0) {
      setFileError("The selected file is empty.");
      setSelectedFile(null);
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setFileError(
        "File exceeds the 5 MB limit. Please choose a smaller file."
      );
      setSelectedFile(null);
      return;
    }

    setFileError(null);
    setApiError(null);
    setSelectedFile(file);
    setResult(null);

    toast({
      title: "Resume file validated",
      description: `${file.name} is ready for analysis.`,
      tone: "success",
    });
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) {
      setFileError("Please upload your resume before starting analysis.");
      return;
    }

    if (!targetRole.trim()) {
      setJdError("Please enter a target job title.");
      return;
    }

    if (!jobDescription.trim()) {
      setJdError("Please enter a job description.");
      return;
    }

    setFileError(null);
    setJdError(null);
    setApiError(null);
    setAnalyzing(true);
    setResult(null);

    const formData = new FormData();

    formData.append("file", selectedFile);
    formData.append("job_title", targetRole.trim());
    formData.append("company_name", companyName.trim());
    formData.append("job_description", jobDescription.trim());

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/resume/match`,
        {
          method: "POST",
          body: formData,
        }
      );

      const responseData = await response.json();

      if (!response.ok) {
        const message =
          typeof responseData.detail === "string"
            ? responseData.detail
            : "Resume analysis failed. Please try again.";

        throw new Error(message);
      }

      const mappedResult = mapApiResponse(
        responseData as ApiResponse,
        selectedFile
      );

      setResult(mappedResult);
      setStatusFilter("all");

      toast({
        title: "Resume analysis completed",
        description: "Your resume has been matched successfully.",
        tone: "success",
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to connect to the backend.";

      setApiError(message);

      toast({
        title: "Analysis failed",
        description: message,
        tone: "error",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setFileError(null);
    setJdError(null);
    setApiError(null);
    setResult(null);
    setStatusFilter("all");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const filteredSkills =
    result?.skills.filter((skill) =>
      statusFilter === "all"
        ? true
        : skill.status === statusFilter
    ) ?? [];

  const counts = {
    found:
      result?.skills.filter((skill) => skill.status === "found").length ??
      0,
    partial:
      result?.skills.filter((skill) => skill.status === "partial").length ??
      0,
    missing:
      result?.skills.filter((skill) => skill.status === "missing").length ??
      0,
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-sage-dark">
            Module 01 · Resume Analysis
          </p>

          <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-forest sm:text-3xl">
            Resume–Job Description Matcher
          </h1>

          <p className="mt-1 text-sm text-ink-muted">
            Upload your resume, enter a job description, and
            discover your evidence-backed skill match.
          </p>
        </div>

        {result && (
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            New Analysis
          </Button>
        )}
      </div>

      {/* Input form */}
      <form onSubmit={handleAnalyze} className="grid gap-5 lg:grid-cols-12">
        {/* Resume upload */}
        <Card className="flex flex-col p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-forest">
              1. Upload Resume
            </h2>

            <span className="text-[11px] text-ink-muted">
              PDF or DOCX · Max 5 MB
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(e) =>
              validateAndAttachFile(e.target.files?.[0])
            }
            className="sr-only"
            id="resume-upload-input"
          />

          <label
            htmlFor="resume-upload-input"
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              validateAndAttachFile(e.dataTransfer.files?.[0]);
            }}
            className={cn(
              "mt-4 flex flex-1 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-9 text-center transition-all duration-200",
              dragging
                ? "border-forest bg-eucalyptus-soft/75"
                : "border-olive-border bg-ivory-soft hover:border-sage hover:bg-eucalyptus-soft/40"
            )}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-olive-border/70 bg-surface text-forest shadow-sm">
              <FileUp className="h-5 w-5" />
            </span>

            <p className="mt-3.5 text-sm font-semibold text-forest">
              Drop your resume here, or{" "}
              <span className="underline decoration-sage">browse</span>
            </p>

            <p className="mt-1 text-xs text-ink-muted">
              Your resume will be analyzed using Gemini AI.
            </p>
          </label>

          {fileError && (
            <p
              role="alert"
              className="mt-3 flex items-center gap-2 rounded-xl border border-[#E4C7C1] bg-status-missing-bg px-3 py-2 text-xs text-status-missing"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              {fileError}
            </p>
          )}

          {selectedFile && (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-eucalyptus bg-eucalyptus-soft/65 px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-surface text-forest">
                  <FileText className="h-4 w-4" />
                </span>

                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-forest">
                    {selectedFile.name}
                  </p>

                  <p className="text-[11px] text-sage-dark">
                    {formatFileSize(selectedFile.size)} · Ready
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  setResult(null);

                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                }}
                className="cursor-pointer rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-surface hover:text-status-missing"
                aria-label="Remove selected file"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="mt-4">
            <label
              htmlFor="target-role"
              className="mb-1.5 block text-xs font-medium text-forest"
            >
              Target Role Title
            </label>

            <input
              id="target-role"
              type="text"
              required
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Graduate Software Engineer"
              className="w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
            />
          </div>

          <div className="mt-4">
            <label
              htmlFor="company-name"
              className="mb-1.5 block text-xs font-medium text-forest"
            >
              Company Name (Optional)
            </label>

            <input
              id="company-name"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Google, TCS, Infosys"
              className="w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
            />
          </div>
        </Card>

        {/* Job description */}
        <Card className="flex flex-col p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-forest">
              2. Paste Job Description
            </h2>
          </div>

          <textarea
            id="jd-input"
            required
            aria-label="Job description text"
            value={jobDescription}
            onChange={(e) => {
              setJobDescription(e.target.value);
              setJdError(null);
            }}
            rows={12}
            placeholder="Write or paste the complete job description here..."
            className="mt-4 min-h-[280px] w-full flex-1 resize-y rounded-2xl border border-olive-border bg-ivory-soft p-4 text-sm leading-relaxed text-ink placeholder:text-ink-subtle transition-colors focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
          />

          {jdError && (
            <p
              role="alert"
              className="mt-2 flex items-center gap-1.5 text-xs text-status-missing"
            >
              <AlertCircle className="h-3.5 w-3.5" />
              {jdError}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-ink-muted tabular-nums">
              {countWords(jobDescription)} words · {jobDescription.length} characters
            </span>

            <Button type="submit" size="md" loading={analyzing}>
              <Sparkles className="h-4 w-4" />
              {analyzing ? "Analyzing..." : "Analyze Resume"}
            </Button>
          </div>
        </Card>
      </form>

      {/* API error */}
      {apiError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-[#E4C7C1] bg-status-missing-bg p-4 text-sm text-status-missing"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

          <div>
            <p className="font-semibold">Analysis could not be completed</p>
            <p className="mt-1">{apiError}</p>
            <p className="mt-1 text-xs">
              Check that the FastAPI backend is running and try again.
            </p>
          </div>
        </div>
      )}

      {/* Analysis loading */}
      <AnimatePresence mode="wait">
        {analyzing ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid gap-5 lg:grid-cols-12"
          >
            <Card className="space-y-4 p-6 lg:col-span-4">
              <div className="skeleton-olive mx-auto h-32 w-32 rounded-full" />
              <div className="skeleton-olive mx-auto h-4 w-2/3 rounded-lg" />
              <div className="skeleton-olive h-14 rounded-2xl" />
            </Card>

            <Card className="space-y-3 p-6 lg:col-span-8">
              <div className="skeleton-olive h-5 w-48 rounded-lg" />
              <div className="skeleton-olive h-40 rounded-2xl" />
            </Card>
          </motion.div>
        ) : result ? (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6"
          >
            {/* Match overview */}
            <div className="grid gap-5 lg:grid-cols-12">
              <Card className="flex flex-col items-center justify-between p-6 text-center lg:col-span-4">
                <div className="w-full text-left">
                  <span className="inline-flex items-center gap-1 rounded-full bg-eucalyptus-soft px-2.5 py-0.5 text-[10px] font-medium text-forest">
                    <Sparkles className="h-3 w-3" />
                    Gemini AI Analysis
                  </span>

                  <h2 className="mt-2 text-base font-semibold text-forest">
                    Compatibility Overview
                  </h2>

                  <p className="mt-0.5 truncate text-xs text-ink-muted">
                    {result.fileName} · {result.fileSizeLabel}
                  </p>

                  <p className="mt-1 text-xs text-ink-muted">
                    {result.targetRole}
                    {result.companyName ? ` · ${result.companyName}` : ""}
                  </p>
                </div>

                <div className="my-5">
                  <ProgressRing
                    value={result.overallScore}
                    size={140}
                    strokeWidth={11}
                    label={`${result.overallScore}%`}
                    sublabel="Match Score"
                  />
                </div>

                <p className="text-xs leading-relaxed text-ink-muted">
                  {result.summary}
                </p>
              </Card>

              {/* Skill counts and strengths */}
              <Card className="p-6 lg:col-span-8">
                <div>
                  <h2 className="text-base font-semibold text-forest">
                    Skill Match Breakdown
                  </h2>

                  <p className="mt-0.5 text-xs text-ink-muted">
                    Actual requirements extracted from the job description.
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-status-found-bg p-4 text-center">
                    <p className="text-2xl font-semibold text-status-found">
                      {counts.found}
                    </p>
                    <p className="mt-1 text-xs text-status-found">
                      Matched
                    </p>
                  </div>

                  <div className="rounded-2xl bg-status-partial-bg p-4 text-center">
                    <p className="text-2xl font-semibold text-status-partial">
                      {counts.partial}
                    </p>
                    <p className="mt-1 text-xs text-status-partial">
                      Partial
                    </p>
                  </div>

                  <div className="rounded-2xl bg-status-missing-bg p-4 text-center">
                    <p className="text-2xl font-semibold text-status-missing">
                      {counts.missing}
                    </p>
                    <p className="mt-1 text-xs text-status-missing">
                      Missing
                    </p>
                  </div>
                </div>

                {result.strengths.length > 0 && (
                  <div className="mt-5 rounded-2xl border border-olive-border/75 bg-ivory-soft p-4">
                    <h3 className="mb-3 text-sm font-semibold text-forest">
                      Your Strengths
                    </h3>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {result.strengths.map((strength, index) => (
                        <div
                          key={`${index}-${strength}`}
                          className="flex items-start gap-2 text-xs leading-relaxed text-ink"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-found" />
                          <span>{strength}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            </div>

            {/* Skill evidence */}
            <Card className="p-5 sm:p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-forest">
                    Skill Mapping &amp; Resume Evidence
                  </h2>

                  <p className="mt-0.5 text-xs text-ink-muted">
                    See how your resume supports each job requirement.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      {
                        key: "all",
                        label: `All (${result.skills.length})`,
                      },
                      {
                        key: "found",
                        label: `Found (${counts.found})`,
                      },
                      {
                        key: "partial",
                        label: `Partial (${counts.partial})`,
                      },
                      {
                        key: "missing",
                        label: `Missing (${counts.missing})`,
                      },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setStatusFilter(tab.key)}
                      className={cn(
                        "cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                        statusFilter === tab.key
                          ? "bg-forest text-ivory"
                          : "border border-olive-border bg-ivory-soft text-ink-muted hover:text-forest"
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid gap-3.5 md:grid-cols-2">
                {filteredSkills.map((skill) => {
                  const meta = SKILL_MATCH_META[skill.status];

                  return (
                    <motion.div
                      key={skill.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-col justify-between rounded-2xl border border-olive-border/85 bg-ivory-soft p-4 transition-colors hover:border-sage"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-semibold text-forest">
                              {skill.skill}
                            </h3>

                            <p className="mt-0.5 text-[11px] capitalize text-ink-muted">
                              {skill.category} · {skill.resumeSection}
                            </p>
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

                        {skill.evidence && (
                          <blockquote className="mt-3 rounded-xl border border-olive-border/70 bg-surface px-3 py-2 text-xs italic leading-relaxed text-ink/85">
                            "{skill.evidence}"
                          </blockquote>
                        )}
                      </div>

                      <p className="mt-3 text-xs leading-relaxed text-sage-dark">
                        <strong className="font-semibold text-forest">
                          Analysis:
                        </strong>{" "}
                        {skill.suggestion}
                      </p>
                    </motion.div>
                  );
                })}

                {filteredSkills.length === 0 && (
                  <p className="text-sm text-ink-muted">
                    No skills found in this category.
                  </p>
                )}
              </div>
            </Card>

            {/* Improvement suggestions */}
            {result.improvements.length > 0 && (
              <Card tone="eucalyptus" className="p-5 sm:p-6">
                <h2 className="text-base font-semibold text-forest">
                  Suggested Improvements
                </h2>

                <p className="mt-0.5 text-xs text-forest/75">
                  Recommendations generated from the missing and partially
                  demonstrated requirements.
                </p>

                <div className="mt-4 space-y-3">
                  {result.improvements.map((improvement, index) => (
                    <div
                      key={`${index}-${improvement}`}
                      className="flex items-start gap-3 rounded-2xl border border-eucalyptus bg-surface/90 p-4"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-eucalyptus-soft text-xs font-semibold text-forest">
                        {index + 1}
                      </span>

                      <p className="text-sm leading-relaxed text-ink">
                        {improvement}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Job responsibilities */}
            {result.responsibilities.length > 0 && (
              <Card className="p-5 sm:p-6">
                <h2 className="text-base font-semibold text-forest">
                  Job Responsibilities
                </h2>

                <ul className="mt-3 space-y-2">
                  {result.responsibilities.map((responsibility, index) => (
                    <li
                      key={`${index}-${responsibility}`}
                      className="flex items-start gap-2 text-sm text-ink-muted"
                    >
                      <span className="mt-1 text-sage-dark">•</span>
                      {responsibility}
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Card className="flex flex-col items-center justify-center p-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-eucalyptus-soft text-forest">
                <FileText className="h-6 w-6" />
              </span>

              <h3 className="mt-4 text-base font-semibold text-forest">
                Ready to analyze your resume?
              </h3>

              <p className="mt-1 max-w-md text-sm text-ink-muted">
                Upload your PDF or DOCX resume, enter a target role,
                paste the job description, and click Analyze Resume.
              </p>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
