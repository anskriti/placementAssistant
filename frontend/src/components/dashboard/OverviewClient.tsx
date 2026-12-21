"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarClock,
  CheckCircle2,
  FileSearch2,
  GraduationCap,
  MessageSquareQuote,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { DemoBanner } from "@/components/common/DemoBadge";
import {
  DASHBOARD_WEEKLY_ACTIVITY,
  DEMO_APPLICATIONS,
  DEMO_RESUME_ANALYSIS,
  DEMO_SKILL_GAPS,
  DEMO_STUDENT_PROFILE,
  DEMO_WEEKLY_PLAN,
  RECENT_ACTIVITY,
} from "@/data/mockData";
import { APPLICATION_STATUS_META, cn, formatReadableDate } from "@/lib/utils";

const MODULE_CARDS = [
  {
    href: "/dashboard/resume-matcher",
    title: "Resume–JD Matcher",
    description:
      "Compare your PDF or DOCX resume against target job descriptions with evidence-backed skill mapping.",
    metricLabel: "Sample Match",
    metricValue: `${DEMO_RESUME_ANALYSIS.overallScore}%`,
    status: "4 Found · 3 Partial · 2 Missing",
    icon: FileSearch2,
    tone: "bg-gradient-to-br from-eucalyptus-soft/85 via-surface to-ivory-soft",
    iconClass: "bg-forest text-ivory",
    cta: "Open Matcher",
  },
  {
    href: "/dashboard/mock-interview",
    title: "AI Mock Interview",
    description:
      "Practise Technical, HR, and Project-based prompts with structured outlines and calm feedback summaries.",
    metricLabel: "Sample Avg",
    metricValue: "81/100",
    status: "9 curated prompts across 3 tracks",
    icon: MessageSquareQuote,
    tone: "bg-gradient-to-br from-[#E2E8DD] via-surface to-bronze-soft/50",
    iconClass: "bg-sage-dark text-ivory",
    cta: "Start Practice",
  },
  {
    href: "/dashboard/skill-planner",
    title: "Smart Skill Planner",
    description:
      "Close missing skill gaps with prioritised learning cards, curated documentation, and weekly tasks.",
    metricLabel: "Tasks Done",
    metricValue: `${DEMO_WEEKLY_PLAN.filter((t) => t.completed).length}/${DEMO_WEEKLY_PLAN.length}`,
    status: `${DEMO_SKILL_GAPS.length} tracked focus areas`,
    icon: GraduationCap,
    tone: "bg-gradient-to-br from-olive-pale/70 via-surface to-eucalyptus-soft/55",
    iconClass: "bg-bronze text-surface",
    cta: "View Plan",
  },
  {
    href: "/dashboard/applications",
    title: "Application Tracker",
    description:
      "Track company roles, deadlines, interview dates, and follow-up reminders across six stages.",
    metricLabel: "Tracked Roles",
    metricValue: String(DEMO_APPLICATIONS.length),
    status: "1 Interview · 1 Assessment · 1 Offered",
    icon: BriefcaseBusiness,
    tone: "bg-gradient-to-br from-surface via-ivory-soft to-eucalyptus-soft/75",
    iconClass: "bg-forest-soft text-ivory",
    cta: "Manage Drives",
  },
];

const UPCOMING_ITEMS = DEMO_APPLICATIONS.filter(
  (app) => app.status === "interview" || app.status === "assessment" || app.status === "applied"
).slice(0, 4);

const STATUS_SUMMARY = [
  { key: "interested", count: DEMO_APPLICATIONS.filter((a) => a.status === "interested").length },
  { key: "applied", count: DEMO_APPLICATIONS.filter((a) => a.status === "applied").length },
  { key: "assessment", count: DEMO_APPLICATIONS.filter((a) => a.status === "assessment").length },
  { key: "interview", count: DEMO_APPLICATIONS.filter((a) => a.status === "interview").length },
  { key: "offered", count: DEMO_APPLICATIONS.filter((a) => a.status === "offered").length },
  { key: "rejected", count: DEMO_APPLICATIONS.filter((a) => a.status === "rejected").length },
] as const;

export function OverviewClient() {
  const completedTasks = DEMO_WEEKLY_PLAN.filter((t) => t.completed).length;
  const skillCompletionPct = Math.round((completedTasks / DEMO_WEEKLY_PLAN.length) * 100);

  return (
    <div className="space-y-6 sm:space-y-7">
      {/* Welcome header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
      >
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-sage-dark">
            KARMAKHETRA · {DEMO_STUDENT_PROFILE.branch}
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-forest sm:text-3xl">
            Welcome back,{" "}
            <span className="font-display italic font-normal text-sage-dark">
              {DEMO_STUDENT_PROFILE.name.split(" ")[0]}.
            </span>
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {DEMO_STUDENT_PROFILE.college} · {DEMO_STUDENT_PROFILE.degree} Class of{" "}
            {DEMO_STUDENT_PROFILE.graduationYear} · CGPA {DEMO_STUDENT_PROFILE.cgpa}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link href="/dashboard/resume-matcher">
            <Button variant="outline" size="sm">
              <FileSearch2 className="h-3.5 w-3.5" />
              Check Resume
            </Button>
          </Link>
          <Link href="/dashboard/applications">
            <Button size="sm">
              <BriefcaseBusiness className="h-3.5 w-3.5" />
              Add Application
            </Button>
          </Link>
        </div>
      </motion.div>

      <DemoBanner description="Metrics, interview feedback, and application records shown here are sample data for frontend demonstration until the FastAPI + Supabase backend is connected." />

      {/* Top readiness overview row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
        >
          <Card tone="forest" className="flex h-full items-center justify-between gap-4 p-5">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-eucalyptus">
                Resume Readiness
              </p>
              <p className="mt-1.5 text-3xl font-semibold tracking-tight tabular-nums">
                {DEMO_RESUME_ANALYSIS.overallScore}%
              </p>
              <p className="mt-1 text-xs text-ivory/75">Sample SWE match</p>
            </div>
            <ProgressRing
              value={DEMO_RESUME_ANALYSIS.overallScore}
              size={76}
              strokeWidth={7}
              color="#B9C8B5"
              trackColor="rgba(255,255,255,0.16)"
              label={`${DEMO_RESUME_ANALYSIS.overallScore}%`}
              className="[&_span]:text-base [&_span]:text-ivory"
            />
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
        >
          <Card className="flex h-full flex-col justify-between p-5" hoverable>
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted">
                Interview Avg
              </p>
              <span className="rounded-lg bg-eucalyptus-soft p-1.5 text-forest">
                <MessageSquareQuote className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3">
              <p className="text-3xl font-semibold tracking-tight text-forest tabular-nums">
                81<span className="text-base font-medium text-ink-muted">/100</span>
              </p>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-olive-pale">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "81%" }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-sage-dark"
                />
              </div>
              <p className="mt-1.5 text-xs text-ink-muted">Sample clarity &amp; structure</p>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.15 }}
        >
          <Card className="flex h-full flex-col justify-between p-5" hoverable>
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted">
                Skill Progress
              </p>
              <span className="rounded-lg bg-bronze-soft p-1.5 text-bronze-dark">
                <GraduationCap className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3">
              <p className="text-3xl font-semibold tracking-tight text-forest tabular-nums">
                {skillCompletionPct}%
              </p>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-olive-pale">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${skillCompletionPct}%` }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-bronze"
                />
              </div>
              <p className="mt-1.5 text-xs text-ink-muted">
                {completedTasks} of {DEMO_WEEKLY_PLAN.length} weekly tasks complete
              </p>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
        >
          <Card className="flex h-full flex-col justify-between p-5" hoverable>
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted">
                Active Applications
              </p>
              <span className="rounded-lg bg-olive-pale p-1.5 text-forest">
                <BriefcaseBusiness className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3">
              <p className="text-3xl font-semibold tracking-tight text-forest tabular-nums">
                {DEMO_APPLICATIONS.filter((a) => a.status !== "rejected").length}
              </p>
              <div className="mt-2.5 flex items-center gap-1.5">
                <span className="rounded-full bg-[#DCE7DF] px-2 py-0.5 text-[10px] font-medium text-forest">
                  1 Interview
                </span>
                <span className="rounded-full bg-forest px-2 py-0.5 text-[10px] font-medium text-ivory">
                  1 Offered
                </span>
              </div>
              <p className="mt-1.5 text-xs text-ink-muted">
                {DEMO_APPLICATIONS.length} total tracked records
              </p>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Four main feature cards */}
      <section aria-label="Core placement modules">
        <div className="mb-3.5 flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight text-forest">
            Your Placement Modules
          </h2>
          <span className="text-xs text-ink-muted">Jump straight into any workflow</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {MODULE_CARDS.map((mod, idx) => {
            const Icon = mod.icon;
            return (
              <motion.div
                key={mod.href}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1 + idx * 0.06 }}
              >
                <Link
                  href={mod.href}
                  className={cn(
                    "group flex h-full flex-col justify-between rounded-3xl border border-olive-border/85 p-5 shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-0.5 hover:border-sage hover:shadow-[var(--shadow-lift)] sm:p-6 focus-olive",
                    mod.tone
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <span
                        className={cn(
                          "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-sm transition-transform duration-300 group-hover:scale-105",
                          mod.iconClass
                        )}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-base font-semibold text-forest">{mod.title}</h3>
                        <p className="mt-0.5 text-xs text-ink-muted">{mod.status}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                        {mod.metricLabel}
                      </p>
                      <p className="text-lg font-semibold text-forest tabular-nums">
                        {mod.metricValue}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                    {mod.description}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-olive-border/65 pt-3.5">
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-forest group-hover:text-sage-dark transition-colors">
                      {mod.cta}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-ink-subtle transition-colors group-hover:text-forest" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Chart + Upcoming deadlines */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-forest">
                Preparation Momentum (Sample Trend)
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Weekly progression across sample resume match and mock interview scores
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-forest" />
                Resume Match
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-bronze" />
                Interview Avg
              </span>
            </div>
          </div>
          <div className="mt-5 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={DASHBOARD_WEEKLY_ACTIVITY}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="forestGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#263C32" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#263C32" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="bronzeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A58F6A" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#A58F6A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#E2E5D8" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="week"
                  tick={{ fill: "#788178", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[40, 100]}
                  tick={{ fill: "#788178", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #CFD4C0",
                    borderRadius: "14px",
                    boxShadow: "0 12px 28px -12px rgba(38,60,50,0.18)",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="resumeScore"
                  name="Resume Match"
                  stroke="#263C32"
                  strokeWidth={2.2}
                  fill="url(#forestGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="interviewAvg"
                  name="Interview Avg"
                  stroke="#A58F6A"
                  strokeWidth={2.2}
                  fill="url(#bronzeGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="flex flex-col p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-forest">
              Upcoming Interviews &amp; Deadlines
            </h2>
            <CalendarClock className="h-4.5 w-4.5 text-sage-dark" aria-hidden="true" />
          </div>
          <div className="mt-4 flex-1 space-y-2.5">
            {UPCOMING_ITEMS.map((app) => {
              const meta = APPLICATION_STATUS_META[app.status];
              return (
                <Link
                  key={app.id}
                  href="/dashboard/applications"
                  className="flex items-center justify-between gap-3 rounded-2xl border border-olive-border/75 bg-ivory-soft p-3.5 transition-colors hover:border-sage hover:bg-eucalyptus-soft/45"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-forest">
                      {app.company}
                    </p>
                    <p className="truncate text-xs text-ink-muted">{app.role}</p>
                    <p className="mt-1 text-[11px] font-medium text-sage-dark">
                      {app.interviewDate
                        ? `Interview: ${formatReadableDate(app.interviewDate)}`
                        : `Deadline: ${formatReadableDate(app.deadline)}`}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                      meta.badgeClass
                    )}
                  >
                    {meta.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Bottom row: Status overview, Recent activity, Recommended next steps */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="p-5 sm:p-6 lg:col-span-4">
          <h2 className="text-base font-semibold text-forest">Application Pipeline</h2>
          <p className="mt-0.5 text-xs text-ink-muted">Breakdown by current status</p>
          <div className="mt-4 space-y-3">
            {STATUS_SUMMARY.map(({ key, count }) => {
              const meta = APPLICATION_STATUS_META[key];
              const pct = DEMO_APPLICATIONS.length
                ? Math.round((count / DEMO_APPLICATIONS.length) * 100)
                : 0;
              return (
                <div key={key}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-medium text-ink">
                      <span className={cn("h-2 w-2 rounded-full", meta.dotClass)} />
                      {meta.label}
                    </span>
                    <span className="font-semibold text-forest tabular-nums">{count}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-ivory-deep">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-forest/80"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5 sm:p-6 lg:col-span-4">
          <h2 className="text-base font-semibold text-forest">Recent Activity</h2>
          <p className="mt-0.5 text-xs text-ink-muted">Latest sample workspace actions</p>
          <div className="mt-4 space-y-3">
            {RECENT_ACTIVITY.map((act) => (
              <Link
                key={act.id}
                href={act.href}
                className="block rounded-2xl border border-olive-border/65 bg-ivory-soft p-3 transition-colors hover:border-sage"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.09em] text-sage-dark">
                    {act.module}
                  </span>
                  <span className="text-[10px] text-ink-subtle">{act.timeLabel}</span>
                </div>
                <p className="mt-1 text-xs font-semibold text-forest">{act.title}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
                  {act.detail}
                </p>
              </Link>
            ))}
          </div>
        </Card>

        <Card tone="eucalyptus" className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-forest">
              <Sparkles className="h-4 w-4 text-bronze-dark" />
              Recommended Next Steps
            </div>
            <ul className="mt-4 space-y-3">
              {[
                {
                  text: "Add one measurable SQL schema bullet to your flagship project",
                  href: "/dashboard/resume-matcher",
                },
                {
                  text: "Complete the EXPLAIN ANALYZE task in Week 1 Skill Planner",
                  href: "/dashboard/skill-planner",
                },
                {
                  text: "Rehearse a project-based walkthrough before Northwind Round 1",
                  href: "/dashboard/mock-interview",
                },
              ].map((step) => (
                <li key={step.text}>
                  <Link
                    href={step.href}
                    className="flex items-start gap-2.5 rounded-2xl border border-eucalyptus bg-surface/80 p-3 text-xs leading-relaxed text-forest transition-colors hover:bg-surface"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage-dark" />
                    <span>{step.text}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <Link href="/dashboard/skill-planner" className="mt-5">
            <Button variant="primary" className="w-full justify-center">
              Continue Weekly Plan
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  );
}
