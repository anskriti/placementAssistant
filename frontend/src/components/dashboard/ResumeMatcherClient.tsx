"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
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
import { DemoBanner } from "@/components/common/DemoBadge";
import { useToast } from "@/components/ui/Toast";
import { DEMO_RESUME_ANALYSIS, SAMPLE_JOB_DESCRIPTIONS } from "@/data/mockData";
import { cn, countWords, formatFileSize, SKILL_MATCH_META } from "@/lib/utils";
import type { ResumeAnalysisResult, SkillMatchStatus } from "@/types";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".pdf", ".docx"];

type FilterKey = "all" | SkillMatchStatus;

export function ResumeMatcherClient() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const [targetRole, setTargetRole] = useState(SAMPLE_JOB_DESCRIPTIONS[0].role);
  const [jobDescription, setJobDescription] = useState(SAMPLE_JOB_DESCRIPTIONS[0].text);
  const [jdError, setJdError] = useState<string | null>(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<ResumeAnalysisResult | null>(DEMO_RESUME_ANALYSIS);
  const [statusFilter, setStatusFilter] = useState<FilterKey>("all");

  const validateAndAttachFile = (file: File | undefined) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    const validExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
    if (!validExt) {
      setFileError("Please upload a PDF (.pdf) or Word (.docx) resume file.");
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setFileError("File exceeds the 5 MB limit. Please choose a smaller file.");
      setSelectedFile(null);
      return;
    }
    setFileError(null);
    setSelectedFile(file);
    toast({
      title: "Resume file validated",
      description: `${file.name} (${formatFileSize(file.size)}) is ready for preview.`,
      tone: "success",
    });
  };

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    let hasErr = false;

    if (!jobDescription.trim() || countWords(jobDescription) < 12) {
      setJdError("Please paste a job description (at least 12 words) to preview matching.");
      hasErr = true;
    } else {
      setJdError(null);
    }

    if (hasErr) return;

    setAnalyzing(true);
    window.setTimeout(() => {
      const nextResult: ResumeAnalysisResult = {
        ...DEMO_RESUME_ANALYSIS,
        fileName: selectedFile ? selectedFile.name : DEMO_RESUME_ANALYSIS.fileName,
        fileSizeLabel: selectedFile
          ? formatFileSize(selectedFile.size)
          : DEMO_RESUME_ANALYSIS.fileSizeLabel,
        targetRole: targetRole.trim() || "Target Role",
        companyHint: selectedFile
          ? "Preview using your uploaded file name + sample analysis engine"
          : DEMO_RESUME_ANALYSIS.companyHint,
      };
      setResult(nextResult);
      setStatusFilter("all");
      setAnalyzing(false);
      toast({
        title: "Demonstration analysis loaded",
        description:
          "Live PDF/DOCX parsing & AI skill extraction will connect to FastAPI + PyMuPDF + Gemini API.",
        tone: "info",
      });
    }, 950);
  };

  const handleReset = () => {
    setSelectedFile(null);
    setFileError(null);
    setJdError(null);
    setResult(null);
    setStatusFilter("all");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const filteredSkills =
    result?.skills.filter((s) => (statusFilter === "all" ? true : s.status === statusFilter)) ??
    [];

  const counts = {
    found: result?.skills.filter((s) => s.status === "found").length ?? 0,
    partial: result?.skills.filter((s) => s.status === "partial").length ?? 0,
    missing: result?.skills.filter((s) => s.status === "missing").length ?? 0,
  };

  const chartData = result
    ? [
        { metric: "Overall", score: result.overallScore, fill: "#263C32" },
        { metric: "Required", score: result.requiredMatchRate, fill: "#4F6B58" },
        { metric: "Preferred", score: result.preferredMatchRate, fill: "#A58F6A" },
        { metric: "Keywords", score: result.keywordCoverage, fill: "#78917B" },
        { metric: "Structure", score: result.formattingScore, fill: "#2F5D46" },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-sage-dark">
            Module 01 · Resume Analysis
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-forest sm:text-3xl">
            Resume–Job Description Matcher
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Upload a PDF or DOCX resume, paste any job description, and inspect
            evidence-backed skill coverage.
          </p>
        </div>
        {result && (
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Preview
          </Button>
        )}
      </div>

      <DemoBanner
        title="Sample Analysis Preview"
        description="File selection and format validation run genuinely in your browser. Actual AI extraction and scoring will connect to FastAPI (PyMuPDF / python-docx + Gemini API); results below are clearly labelled demonstration data."
      />

      {/* Input form */}
      <form onSubmit={handleAnalyze} className="grid gap-5 lg:grid-cols-12">
        {/* Upload card */}
        <Card className="flex flex-col p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-forest">1. Upload Resume</h2>
            <span className="text-[11px] text-ink-muted">PDF or DOCX · Max 5 MB</span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(e) => validateAndAttachFile(e.target.files?.[0])}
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
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-forest shadow-sm border border-olive-border/70">
              <FileUp className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-3.5 text-sm font-semibold text-forest">
              Drop your resume here, or <span className="underline decoration-sage">browse</span>
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Optional in preview mode — or load the sample analysis directly.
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
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-surface hover:text-status-missing cursor-pointer"
                aria-label="Remove selected file"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="mt-4">
            <label htmlFor="target-role" className="mb-1.5 block text-xs font-medium text-forest">
              Target Role Title
            </label>
            <input
              id="target-role"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Graduate Software Engineer"
              className="w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
            />
          </div>
        </Card>

        {/* Job description card */}
        <Card className="flex flex-col p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-forest">2. Paste Job Description</h2>
            <div className="flex flex-wrap items-center gap-1.5">
              {SAMPLE_JOB_DESCRIPTIONS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    setJobDescription(sample.text);
                    setTargetRole(sample.role);
                    setJdError(null);
                  }}
                  className="rounded-full border border-olive-border bg-ivory-soft px-2.5 py-1 text-[11px] font-medium text-forest transition-colors hover:border-sage hover:bg-eucalyptus-soft cursor-pointer"
                >
                  Load: {sample.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            id="jd-input"
            aria-label="Job description text"
            value={jobDescription}
            onChange={(e) => {
              setJobDescription(e.target.value);
              if (jdError) setJdError(null);
            }}
            rows={8}
            placeholder="Paste required and preferred qualifications from the job posting..."
            className="mt-4 w-full flex-1 resize-y rounded-2xl border border-olive-border bg-ivory-soft p-4 text-sm leading-relaxed text-ink placeholder:text-ink-subtle transition-colors focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
          />

          {jdError && (
            <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-status-missing">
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
              {analyzing ? "Loading Preview…" : "Analyse Resume (Demo)"}
            </Button>
          </div>
        </Card>
      </form>

      {/* Loading skeleton */}
      <AnimatePresence mode="wait">
        {analyzing ? (
          <motion.div
            key="skeleton"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid gap-5 lg:grid-cols-12"
          >
            <Card className="p-6 lg:col-span-4 space-y-4">
              <div className="mx-auto h-32 w-32 rounded-full skeleton-olive" />
              <div className="h-4 w-2/3 mx-auto rounded-lg skeleton-olive" />
              <div className="h-14 rounded-2xl skeleton-olive" />
            </Card>
            <Card className="p-6 lg:col-span-8 space-y-3">
              <div className="h-5 w-48 rounded-lg skeleton-olive" />
              <div className="h-40 rounded-2xl skeleton-olive" />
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
            {/* Overview & chart */}
            <div className="grid gap-5 lg:grid-cols-12">
              <Card className="flex flex-col items-center justify-between p-6 text-center lg:col-span-4">
                <div className="w-full text-left">
                  <span className="inline-flex items-center gap-1 rounded-full bg-bronze-soft px-2.5 py-0.5 text-[10px] font-medium text-bronze-dark">
                    <Sparkles className="h-3 w-3" />
                    Demonstration Output
                  </span>
                  <h2 className="mt-2 text-base font-semibold text-forest">
                    Compatibility Overview
                  </h2>
                  <p className="mt-0.5 truncate text-xs text-ink-muted">
                    {result.fileName} · {result.fileSizeLabel}
                  </p>
                </div>

                <div className="my-5">
                  <ProgressRing
                    value={result.overallScore}
                    size={140}
                    strokeWidth={11}
                    label={`${result.overallScore}%`}
                    sublabel="Sample Match"
                  />
                </div>

                <p className="text-xs leading-relaxed text-ink-muted">
                  {result.summary}
                </p>
              </Card>

              <Card className="p-6 lg:col-span-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-forest">
                      Dimension Breakdown · {result.targetRole}
                    </h2>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Comparing required skills, preferred skills, keywords, and formatting
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded-full bg-status-found-bg px-2.5 py-1 font-medium text-status-found">
                      {counts.found} Found
                    </span>
                    <span className="rounded-full bg-status-partial-bg px-2.5 py-1 font-medium text-status-partial">
                      {counts.partial} Partial
                    </span>
                    <span className="rounded-full bg-status-missing-bg px-2.5 py-1 font-medium text-status-missing">
                      {counts.missing} Missing
                    </span>
                  </div>
                </div>

                <div className="mt-5 h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{ top: 10, right: 8, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid stroke="#E2E5D8" strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="metric"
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
                        cursor={{ fill: "#EAE8DC", opacity: 0.45 }}
                        contentStyle={{
                          backgroundColor: "#FFFFFF",
                          border: "1px solid #CFD4C0",
                          borderRadius: "12px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="score" radius={[10, 10, 0, 0]} maxBarSize={48}>
                        {chartData.map((entry) => (
                          <Cell key={entry.metric} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Strengths */}
                <div className="mt-4 grid gap-2 rounded-2xl border border-olive-border/75 bg-ivory-soft p-4 sm:grid-cols-3">
                  {result.strengths.map((str) => (
                    <div key={str} className="flex items-start gap-2 text-xs text-ink">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-found" />
                      <span>{str}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Skill Evidence List */}
            <Card className="p-5 sm:p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-forest">
                    Skill Mapping &amp; Resume Evidence
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Filter skills by evidence strength to focus edits cleanly
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { key: "all", label: `All (${result.skills.length})` },
                      { key: "found", label: `Found (${counts.found})` },
                      { key: "partial", label: `Partial (${counts.partial})` },
                      { key: "missing", label: `Not Found (${counts.missing})` },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setStatusFilter(tab.key)}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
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
                              {skill.category} skill
                              {skill.resumeSection ? ` · ${skill.resumeSection}` : ""}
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

                        {/* Evidence meter */}
                        <div className="mt-3">
                          <div className="flex justify-between text-[10px] text-ink-muted">
                            <span>Evidence strength (sample)</span>
                            <span className="font-semibold text-forest tabular-nums">
                              {skill.confidence}%
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-olive-pale">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${skill.confidence}%` }}
                              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                              className={cn("h-full rounded-full", meta.barClass)}
                            />
                          </div>
                        </div>

                        {skill.evidence && (
                          <blockquote className="mt-3 rounded-xl border border-olive-border/70 bg-surface px-3 py-2 text-xs italic leading-relaxed text-ink/85">
                            &ldquo;{skill.evidence}&rdquo;
                          </blockquote>
                        )}
                      </div>

                      <p className="mt-3 text-xs leading-relaxed text-sage-dark">
                        <strong className="font-semibold text-forest">Tip:</strong>{" "}
                        {skill.suggestion}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </Card>

            {/* Suggested Improvements */}
            <Card tone="eucalyptus" className="p-5 sm:p-6">
              <h2 className="text-base font-semibold text-forest">
                Suggested Resume Improvements
              </h2>
              <p className="mt-0.5 text-xs text-forest/75">
                Ordered from highest expected impact to final polish
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {result.improvements.map((imp) => (
                  <div
                    key={imp.id}
                    className="rounded-2xl border border-eucalyptus bg-surface/90 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.09em] text-sage-dark">
                        {imp.section}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-medium capitalize",
                          imp.priority === "high"
                            ? "bg-status-missing-bg text-status-missing"
                            : imp.priority === "medium"
                              ? "bg-bronze-soft text-bronze-dark"
                              : "bg-eucalyptus-soft text-forest"
                        )}
                      >
                        {imp.priority} priority
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-semibold text-forest">
                      {imp.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      {imp.detail}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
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
                Ready for your resume preview
              </h3>
              <p className="mt-1 max-w-md text-sm text-ink-muted">
                Select a PDF or DOCX resume above, choose or paste a job description,
                and click Analyse Resume to inspect the demonstration breakdown.
              </p>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
