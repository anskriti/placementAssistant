"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileSearch2,
  Layers3,
  MessageSquareQuote,
  ShieldCheck,
  Sparkles,
  Target,
  TimerReset,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { BrandMark } from "@/components/common/BrandMark";
import { cn } from "@/lib/utils";

const WHY_POINTS = [
  {
    title: "Built for real students, not HR dashboards",
    description:
      "Calm typography, clear next actions, and practical guidance tuned to campus drives, internships, and first full-time roles.",
    icon: Target,
  },
  {
    title: "Honest evidence over inflated scores",
    description:
      "Instead of mysterious numbers, every insight connects back to visible resume bullets, practice prompts, or missing skills.",
    icon: ShieldCheck,
  },
  {
    title: "Designed for every branch & degree",
    description:
      "Whether you study CS, Electronics, Mechanical, Commerce, or Design, the workflow adapts to your target role and job descriptions.",
    icon: BookOpen,
  },
  {
    title: "Connected end-to-end workspace",
    description:
      "Resume gaps feed your skill planner; planned projects inform your interviews; every application keeps its own context and dates.",
    icon: Layers3,
  },
];

const STUDENT_BENEFITS = [
  {
    metric: "1 Hub",
    title: "Zero spreadsheet chaos",
    detail: "Replace scattered PDFs, notes apps, and browser tabs with one calm workspace.",
    icon: ClipboardCheck,
  },
  {
    metric: "30 min",
    title: "Focused daily prep blocks",
    detail: "Weekly tasks break large skill gaps into realistic sessions between classes.",
    icon: TimerReset,
  },
  {
    metric: "3 Tracks",
    title: "Balanced interview fluency",
    detail: "Practise Technical, HR, and Project-based prompts so no panel catches you off guard.",
    icon: MessageSquareQuote,
  },
];

const PREVIEW_TABS = [
  {
    id: "matcher",
    label: "Resume Matcher",
    icon: FileSearch2,
    heading: "Evidence-backed resume review before you apply",
    summary:
      "Upload PDF or DOCX, paste a job description, and inspect Found, Partially Demonstrated, and Not Found skills side-by-side.",
    href: "/dashboard/resume-matcher",
    bullets: [
      "Side-by-side compatibility ring and skill breakdown",
      "Exact evidence quotes from your project & experience sections",
      "Prioritised improvements ordered by recruiter impact",
    ],
    panel: (
      <div className="space-y-3 rounded-2xl border border-olive-border bg-surface p-5">
        <div className="flex items-center justify-between border-b border-olive-border/70 pb-3">
          <div>
            <p className="text-xs text-ink-muted">Sample Analysis</p>
            <p className="text-sm font-semibold text-forest">Graduate Software Engineer</p>
          </div>
          <span className="rounded-full bg-eucalyptus-soft px-3 py-1 text-sm font-semibold text-forest tabular-nums">
            76% Match
          </span>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl bg-status-found-bg/80 p-3">
            <p className="text-xl font-semibold text-status-found tabular-nums">4</p>
            <p className="text-[11px] font-medium text-status-found">Found skills</p>
          </div>
          <div className="rounded-xl bg-status-partial-bg/80 p-3">
            <p className="text-xl font-semibold text-status-partial tabular-nums">3</p>
            <p className="text-[11px] font-medium text-status-partial">Partial proof</p>
          </div>
          <div className="rounded-xl bg-status-missing-bg/80 p-3">
            <p className="text-xl font-semibold text-status-missing tabular-nums">2</p>
            <p className="text-[11px] font-medium text-status-missing">Missing skills</p>
          </div>
        </div>
        <div className="rounded-xl border border-olive-border/70 bg-ivory-soft p-3 text-xs text-ink-muted">
          <span className="font-semibold text-forest">Evidence quote: </span>
          &ldquo;Built a responsive campus event registration portal in React and TypeScript serving 1,200+ student sign-ups.&rdquo;
        </div>
      </div>
    ),
  },
  {
    id: "interview",
    label: "Mock Interview",
    icon: MessageSquareQuote,
    heading: "Structured practice for technical, HR & project rounds",
    summary:
      "Configure role, interview type, and difficulty, draft answers in a focused prompt workspace, and review structured feedback outlines.",
    href: "/dashboard/mock-interview",
    bullets: [
      "Three interview categories with difficulty progression",
      "Built-in answer cues, word counter, and progress indicator",
      "Clear summary covering clarity, depth, and structure",
    ],
    panel: (
      <div className="space-y-3 rounded-2xl border border-olive-border bg-surface p-5">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-eucalyptus-soft px-2.5 py-1 text-[11px] font-medium text-forest">
            Project-Based · Intermediate
          </span>
          <span className="text-xs font-medium text-ink-muted">Question 2 of 3</span>
        </div>
        <p className="text-sm font-medium leading-relaxed text-forest">
          &ldquo;What is one technical decision in your flagship project that you would revisit today, and why?&rdquo;
        </p>
        <div className="rounded-xl border border-olive-border bg-ivory-soft p-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-sage-dark">
            Suggested Outline
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Original choice &amp; reason → Pain point observed → Better alternative → Incremental migration path.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "planner",
    label: "Skill Planner",
    icon: Sparkles,
    heading: "Turn missing skills into calm weekly momentum",
    summary:
      "Prioritise gaps by hiring impact, browse recommended documentation and practice exercises, and check off weekly milestones.",
    href: "/dashboard/skill-planner",
    bullets: [
      "Visual gap meters comparing current vs target readiness",
      "Curated docs, exercises, and portfolio project ideas",
      "Interactive weekly completion tracking with live progress",
    ],
    panel: (
      <div className="space-y-3 rounded-2xl border border-olive-border bg-surface p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-forest">Week 1 · Data &amp; Testing</p>
          <span className="text-xs font-medium text-sage-dark tabular-nums">2 / 3 done</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-olive-pale">
          <div className="h-full w-2/3 rounded-full bg-forest" />
        </div>
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2 rounded-xl bg-eucalyptus-soft/55 px-3 py-2 text-forest">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-status-found" />
            Revise SQL joins, CTEs, and indexing fundamentals
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-ivory-soft px-3 py-2 text-ink">
            <span className="h-4 w-4 shrink-0 rounded-full border border-sage" />
            Run EXPLAIN ANALYZE on 5 dashboard aggregation queries
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "tracker",
    label: "Application Tracker",
    icon: Compass,
    heading: "Every company, deadline & interview date in view",
    summary:
      "Add opportunities, switch stages across six placement statuses, filter quickly, and maintain clean application histories.",
    href: "/dashboard/applications",
    bullets: [
      "Full client-side CRUD with status history logging",
      "Instant search and filter chips across 6 pipeline stages",
      "Responsive table on desktop and clean cards on mobile",
    ],
    panel: (
      <div className="space-y-2.5 rounded-2xl border border-olive-border bg-surface p-5">
        {[
          { co: "Northwind Systems", role: "Graduate SWE", date: "26 Dec", status: "Interview", cls: "bg-[#DCE7DF] text-forest" },
          { co: "Kestrel Health", role: "Product Analyst", date: "24 Dec", status: "Assessment", cls: "bg-bronze-soft text-bronze-dark" },
          { co: "Alder Cloud", role: "Frontend Intern", date: "Offer", status: "Offered", cls: "bg-forest text-ivory" },
        ].map((row) => (
          <div
            key={row.co}
            className="flex items-center justify-between gap-3 rounded-xl border border-olive-border/75 bg-ivory-soft px-3.5 py-2.5"
          >
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-forest">{row.co}</p>
              <p className="truncate text-[11px] text-ink-muted">{row.role}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden text-[11px] text-ink-muted sm:inline">{row.date}</span>
              <span className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-medium", row.cls)}>
                {row.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    ),
  },
];

export function EditorialSections() {
  const [selectedTab, setSelectedTab] = useState(PREVIEW_TABS[0].id);
  const currentTab = PREVIEW_TABS.find((t) => t.id === selectedTab) ?? PREVIEW_TABS[0];

  return (
    <>
      {/* Interactive Product Preview */}
      <section className="py-20 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55 }}
            className="mx-auto max-w-2xl text-center"
          >
            <span className="inline-flex items-center rounded-full border border-olive-border bg-surface px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-sage-dark">
              Product Preview
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-forest sm:text-4xl">
              Explore the workspace before you sign in
            </h2>
            <p className="mt-3 text-base text-ink-muted">
              Switch between all four core workflows to see how information flows
              calmly across your placement prep.
            </p>
          </motion.div>

          {/* Animated underline/pill tabs */}
          <div className="mt-10 flex flex-wrap justify-center gap-2">
            {PREVIEW_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === selectedTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedTab(tab.id)}
                  className={cn(
                    "relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-olive cursor-pointer",
                    isActive ? "text-ivory" : "text-ink-muted hover:text-forest"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="landing-preview-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-forest shadow-sm"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 overflow-hidden rounded-[2rem] border border-olive-border bg-gradient-to-br from-eucalyptus-soft/55 via-ivory-soft to-olive-pale/45 p-6 shadow-[var(--shadow-card)] sm:p-8 lg:p-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTab.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="grid items-center gap-8 lg:grid-cols-12"
              >
                <div className="lg:col-span-5">
                  <h3 className="text-2xl font-semibold tracking-tight text-forest">
                    {currentTab.heading}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    {currentTab.summary}
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    {currentTab.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5 text-sm text-ink">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage-dark" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6">
                    <Link href={currentTab.href}>
                      <Button variant="primary" size="md" className="group rounded-full">
                        Try {currentTab.label}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </Button>
                    </Link>
                  </div>
                </div>
                <div className="lg:col-span-7">{currentTab.panel}</div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Why Choose Us / About */}
      <section
        id="about"
        className="border-t border-olive-border/75 bg-surface/65 py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-5"
            >
              <span className="inline-flex items-center rounded-full border border-[#E0D3BC] bg-bronze-soft px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-bronze-dark">
                Why Choose KARMAKHETRA
              </span>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-forest sm:text-4xl">
                Designed with the restraint of an{" "}
                <span className="font-display italic font-normal text-sage-dark">
                  editorial tool.
                </span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
                Most placement portals feel noisy, intimidating, and built only
                for administrators. KARMAKHETRA gives students a composed,
                thoughtful space that respects focus, celebrates incremental
                progress, and never fakes metrics.
              </p>

              {/* Benefits strip */}
              <div className="mt-8 space-y-3">
                {STUDENT_BENEFITS.map((b) => {
                  const Icon = b.icon;
                  return (
                    <div
                      key={b.title}
                      className="flex items-start gap-3.5 rounded-2xl border border-olive-border/80 bg-ivory-soft p-4"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-eucalyptus-soft text-forest">
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-sm font-semibold text-forest">{b.title}</span>
                          <span className="rounded-full bg-bronze-soft px-2 py-0.5 text-[10px] font-medium text-bronze-dark">
                            {b.metric}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                          {b.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {WHY_POINTS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{
                      duration: 0.5,
                      delay: idx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={{ y: -3 }}
                    className="rounded-3xl border border-olive-border/85 bg-ivory-soft p-6 shadow-[var(--shadow-card)] transition-shadow hover:border-sage/75 hover:shadow-[var(--shadow-lift)]"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest text-ivory">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-lg font-semibold tracking-tight text-forest">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {item.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.25rem] border border-forest-soft bg-gradient-to-br from-forest via-forest-soft to-[#314B3D] px-6 py-14 text-center text-ivory shadow-[var(--shadow-floating)] sm:px-12 sm:py-20"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-sage/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-bronze/20 blur-3xl"
          />
          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-eucalyptus/30 bg-ivory/10 px-3.5 py-1 text-xs font-medium text-eucalyptus">
              <Sparkles className="h-3.5 w-3.5" />
              Interactive student dashboard ready to explore
            </span>
            <h2 className="mt-5 text-3xl font-semibold tracking-[-0.025em] sm:text-4xl lg:text-[2.75rem]">
              Bring calm clarity to your next{" "}
              <span className="font-display italic font-normal text-eucalyptus">
                placement season.
              </span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ivory/80 sm:text-base">
              Step into the dashboard to test resume matching, mock interview
              prompts, weekly skill plans, and the full application tracker.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link href="/dashboard">
                <Button
                  size="lg"
                  className="group rounded-full border-ivory bg-ivory px-7 text-forest hover:bg-eucalyptus-soft"
                >
                  Open Student Dashboard
                  <ArrowRight className="h-4.5 w-4.5 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
              <Link href="/dashboard/resume-matcher">
                <Button
                  size="lg"
                  variant="ghost"
                  className="rounded-full border border-ivory/25 text-ivory hover:bg-ivory/10 hover:text-ivory"
                >
                  Preview Resume Matcher
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-olive-border/80 bg-ivory-soft py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <BrandMark showTagline size="lg" />
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-dark">
                Your Career. Your Journey. Your Future.
              </p>
              <p className="mt-1 font-display text-lg italic text-bronze-dark">
                Where ambition meets opportunity.
              </p>
              <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-ink-muted">
                An AI-Powered Career &amp; Placement Assistant built with a
                calm, student-first aesthetic. Currently running with clearly
                labelled frontend demonstration data ahead of FastAPI integration.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-forest">
                  Modules
                </h3>
                <ul className="mt-3.5 space-y-2.5 text-sm text-ink-muted">
                  <li><Link href="/dashboard/resume-matcher" className="hover:text-forest transition-colors">Resume Matcher</Link></li>
                  <li><Link href="/dashboard/mock-interview" className="hover:text-forest transition-colors">Mock Interview</Link></li>
                  <li><Link href="/dashboard/skill-planner" className="hover:text-forest transition-colors">Skill Planner</Link></li>
                  <li><Link href="/dashboard/applications" className="hover:text-forest transition-colors">Application Tracker</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-forest">
                  Platform
                </h3>
                <ul className="mt-3.5 space-y-2.5 text-sm text-ink-muted">
                  <li><a href="#home" className="hover:text-forest transition-colors">Home</a></li>
                  <li><a href="#features" className="hover:text-forest transition-colors">Features</a></li>
                  <li><a href="#how-it-works" className="hover:text-forest transition-colors">How It Works</a></li>
                  <li><a href="#about" className="hover:text-forest transition-colors">About</a></li>
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-forest">
                  Workspace
                </h3>
                <ul className="mt-3.5 space-y-2.5 text-sm text-ink-muted">
                  <li><Link href="/dashboard" className="hover:text-forest transition-colors">Student Dashboard</Link></li>
                  <li><Link href="/dashboard/settings" className="hover:text-forest transition-colors">Settings</Link></li>
                  <li><Link href="/dashboard/help" className="hover:text-forest transition-colors">Help &amp; Support</Link></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-olive-border/80 pt-6 text-xs text-ink-muted sm:flex-row sm:items-center">
            <p>© 2026 KARMAKHETRA. AI-Powered Career &amp; Placement Assistant.</p>
            <p>Where ambition meets opportunity · Sage &amp; Olive Design System</p>
          </div>
        </div>
      </footer>
    </>
  );
}
