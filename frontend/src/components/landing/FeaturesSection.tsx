"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  FileSearch2,
  GraduationCap,
  MessageSquareQuote,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface FeatureDetail {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  highlights: string[];
  href: string;
  ctaLabel: string;
  accentClass: string;
  iconBg: string;
  icon: typeof FileSearch2;
  preview: React.ReactNode;
}

const FEATURES: FeatureDetail[] = [
  {
    id: "resume-matcher",
    title: "Resume–JD Matcher",
    eyebrow: "Module 01",
    description:
      "Compare your PDF or DOCX resume directly against any target job description. See which skills are proven, partially shown, or missing—backed by exact resume evidence.",
    highlights: [
      "Categorises Found, Partially Demonstrated, and Not Found skills",
      "Highlights supporting snippets from your resume sections",
      "Offers prioritised edits before you click submit",
    ],
    href: "/dashboard/resume-matcher",
    ctaLabel: "Open Resume Matcher",
    accentClass: "from-eucalyptus-soft/90 via-surface to-ivory-soft",
    iconBg: "bg-forest text-ivory",
    icon: FileSearch2,
    preview: (
      <div className="space-y-2 rounded-2xl border border-olive-border/80 bg-surface/90 p-3">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-forest">TypeScript & React</span>
          <span className="rounded-full bg-status-found-bg px-2 py-0.5 font-medium text-status-found">
            Found
          </span>
        </div>
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-forest">PostgreSQL & SQL</span>
          <span className="rounded-full bg-status-partial-bg px-2 py-0.5 font-medium text-status-partial">
            Partial
          </span>
        </div>
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-forest">Docker & CI/CD</span>
          <span className="rounded-full bg-status-missing-bg px-2 py-0.5 font-medium text-status-missing">
            Missing
          </span>
        </div>
      </div>
    ),
  },
  {
    id: "mock-interview",
    title: "AI Mock Interview",
    eyebrow: "Module 02",
    description:
      "Practise role-aware technical, HR, and project-based questions in a calm, distraction-free studio with structured feedback on clarity, depth, and narrative flow.",
    highlights: [
      "Choose Technical, HR, or Project-based interview tracks",
      "Adjust difficulty from foundational to advanced panels",
      "Receive structured outlines and actionable improvement cues",
    ],
    href: "/dashboard/mock-interview",
    ctaLabel: "Start Mock Session",
    accentClass: "from-[#E1E7DC] via-surface to-bronze-soft/45",
    iconBg: "bg-sage-dark text-ivory",
    icon: MessageSquareQuote,
    preview: (
      <div className="space-y-2 rounded-2xl border border-olive-border/80 bg-surface/90 p-3">
        <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.08em] text-ink-muted">
          <span>Project Walkthrough</span>
          <span className="text-forest">Q2 / 3</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-olive-pale">
          <div className="h-full w-2/3 rounded-full bg-forest" />
        </div>
        <div className="grid grid-cols-3 gap-1.5 pt-1 text-center">
          <div className="rounded-lg bg-ivory-soft py-1.5">
            <p className="text-[11px] font-semibold text-forest">84</p>
            <p className="text-[9px] text-ink-muted">Clarity</p>
          </div>
          <div className="rounded-lg bg-ivory-soft py-1.5">
            <p className="text-[11px] font-semibold text-forest">78</p>
            <p className="text-[9px] text-ink-muted">Depth</p>
          </div>
          <div className="rounded-lg bg-ivory-soft py-1.5">
            <p className="text-[11px] font-semibold text-forest">82</p>
            <p className="text-[9px] text-ink-muted">Flow</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "skill-planner",
    title: "Smart Skill Planner",
    eyebrow: "Module 03",
    description:
      "Turn vague placement anxiety into a manageable week-by-week plan. Focus on the exact missing skills, curated resources, and practical mini-projects that matter.",
    highlights: [
      "Prioritised gap cards with current vs target readiness",
      "Checkable weekly learning plan tailored for semester pacing",
      "Practical portfolio exercises to generate real resume evidence",
    ],
    href: "/dashboard/skill-planner",
    ctaLabel: "View Skill Planner",
    accentClass: "from-olive-pale/75 via-surface to-eucalyptus-soft/55",
    iconBg: "bg-bronze text-surface",
    icon: GraduationCap,
    preview: (
      <div className="space-y-2 rounded-2xl border border-olive-border/80 bg-surface/90 p-3">
        {[
          { label: "Week 1 · SQL schema design", done: true },
          { label: "Week 2 · Unit test coverage", done: false },
          { label: "Week 3 · Docker & CI basics", done: false },
        ].map((t) => (
          <div key={t.label} className="flex items-center gap-2 text-[11px]">
            <span
              className={cn(
                "flex h-4 w-4 shrink-0 items-center justify-center rounded-md border",
                t.done
                  ? "border-forest bg-forest text-ivory"
                  : "border-olive-border bg-ivory-soft"
              )}
            >
              {t.done && <Check className="h-2.5 w-2.5" />}
            </span>
            <span className={t.done ? "text-ink-muted line-through" : "text-ink"}>
              {t.label}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "application-tracker",
    title: "Application Tracker",
    eyebrow: "Module 04",
    description:
      "Keep every campus drive, referral, online assessment, interview date, and follow-up note neatly organised without juggling fragile spreadsheets.",
    highlights: [
      "Track Interested, Applied, Assessment, Interview, Offered & Rejected",
      "Search, filter by status, edit details, and log history events",
      "Spot upcoming deadlines and follow-up reminders at a glance",
    ],
    href: "/dashboard/applications",
    ctaLabel: "Open Tracker",
    accentClass: "from-surface via-ivory-soft to-eucalyptus-soft/80",
    iconBg: "bg-forest-soft text-ivory",
    icon: BriefcaseBusiness,
    preview: (
      <div className="space-y-1.5 rounded-2xl border border-olive-border/80 bg-surface/90 p-3">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-forest">Northwind Systems</span>
          <span className="rounded-full bg-[#DCE7DF] px-2 py-0.5 text-[10px] font-medium text-forest">
            Interview
          </span>
        </div>
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-forest">Kestrel Health</span>
          <span className="rounded-full bg-bronze-soft px-2 py-0.5 text-[10px] font-medium text-bronze-dark">
            Assessment
          </span>
        </div>
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-forest">Alder Cloud</span>
          <span className="rounded-full bg-forest px-2 py-0.5 text-[10px] font-medium text-ivory">
            Offered
          </span>
        </div>
      </div>
    ),
  },
];

export function FeaturesSection() {
  const [activeFeature, setActiveFeature] = useState<FeatureDetail | null>(null);

  return (
    <section id="features" className="relative py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center rounded-full border border-olive-border bg-surface px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-sage-dark">
            Four Integrated Modules
          </span>
          <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-forest sm:text-4xl">
            Everything placement season demands,{" "}
            <span className="font-display italic font-normal text-sage-dark">
              calmly unified.
            </span>
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-ink-muted">
            Designed to mirror how real hiring pipelines work—so every hour spent
            preparing connects directly to the roles you apply for.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.article
                key={feature.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -4 }}
                className={cn(
                  "group relative flex h-full flex-col justify-between overflow-hidden rounded-[1.75rem] border border-olive-border/85 bg-gradient-to-br p-6 shadow-[var(--shadow-card)] transition-shadow duration-300 hover:border-sage/75 hover:shadow-[var(--shadow-lift)] sm:p-7",
                  feature.accentClass
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <span
                        className={cn(
                          "flex h-11 w-11 items-center justify-center rounded-2xl shadow-sm transition-transform duration-300 group-hover:scale-105",
                          feature.iconBg
                        )}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                          {feature.eyebrow}
                        </p>
                        <h3 className="text-xl font-semibold tracking-tight text-forest">
                          {feature.title}
                        </h3>
                      </div>
                    </div>
                    <Link
                      href={feature.href}
                      aria-label={`Open ${feature.title}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-olive-border bg-surface/90 text-forest transition-all duration-200 hover:border-forest hover:bg-forest hover:text-ivory focus-olive"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                    {feature.description}
                  </p>
                </div>

                <div className="mt-6 space-y-4">
                  {feature.preview}
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveFeature(feature)}
                      className="text-sm font-medium text-forest underline decoration-eucalyptus underline-offset-4 transition-colors hover:text-sage-dark hover:decoration-sage focus-olive cursor-pointer"
                    >
                      Learn More
                    </button>
                    <Link
                      href={feature.href}
                      className="inline-flex items-center gap-1 text-xs font-medium text-sage-dark transition-colors hover:text-forest"
                    >
                      Try preview
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      <Modal
        open={Boolean(activeFeature)}
        onClose={() => setActiveFeature(null)}
        title={activeFeature?.title ?? ""}
        description={activeFeature ? `${activeFeature.eyebrow} · Feature overview` : ""}
      >
        {activeFeature && (
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-ink/90">
              {activeFeature.description}
            </p>
            <div className="space-y-2.5 rounded-2xl border border-olive-border bg-surface p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-sage-dark">
                What you can do
              </p>
              {activeFeature.highlights.map((item) => (
                <div key={item} className="flex items-start gap-2.5 text-sm text-ink">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-eucalyptus-soft text-forest">
                    <Check className="h-3 w-3" />
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setActiveFeature(null)}>
                Close
              </Button>
              <Link href={activeFeature.href}>
                <Button className="w-full sm:w-auto">
                  {activeFeature.ctaLabel}
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
