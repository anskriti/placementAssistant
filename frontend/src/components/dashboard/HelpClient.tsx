"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  FileSearch2,
  GraduationCap,
  HelpCircle,
  MessageSquareQuote,
  BriefcaseBusiness,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "Is the AI analysis live right now?",
    a: "Not yet. This build is the complete, interactive frontend with clearly labelled sample data and typed API service contracts ready for Python 3.12, FastAPI, Gemini API, Supabase PostgreSQL, PyMuPDF, and python-docx.",
  },
  {
    q: "Are my uploaded resumes sent to a server?",
    a: "No. Resume selection and PDF/DOCX validation run strictly inside your browser to preview the workflow. Nothing is uploaded externally until the backend is configured.",
  },
  {
    q: "Does the Application Tracker save my edits?",
    a: "Yes. Additions, edits, status changes, and deletions are persisted in your browser's localStorage during demonstration mode. You can restore the 6 sample records anytime with the Reset Sample Data button.",
  },
  {
    q: "Is KARMAKHETRA only for Computer Science students?",
    a: "No. KARMAKHETRA is designed as an AI-Powered Career & Placement Assistant for college students across all academic branches and degree programmes.",
  },
  {
    q: "Why do animations respect reduced motion?",
    a: "KARMAKHETRA wraps its interface in Framer Motion's MotionConfig with reducedMotion=\"user\" and includes CSS prefers-reduced-motion rules so motion remains accessible and comfortable for every student.",
  },
];

const QUICK_LINKS = [
  {
    href: "/dashboard/resume-matcher",
    title: "Resume–JD Matcher",
    desc: "Test PDF/DOCX validation and evidence breakdown.",
    icon: FileSearch2,
  },
  {
    href: "/dashboard/mock-interview",
    title: "AI Mock Interview",
    desc: "Try Technical, HR, or Project practice sessions.",
    icon: MessageSquareQuote,
  },
  {
    href: "/dashboard/skill-planner",
    title: "Smart Skill Planner",
    desc: "Check off weekly milestones and browse resources.",
    icon: GraduationCap,
  },
  {
    href: "/dashboard/applications",
    title: "Application Tracker",
    desc: "Add, edit, filter, and track placement drives.",
    icon: BriefcaseBusiness,
  },
];

export function HelpClient() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-sage-dark">
          Guidance &amp; FAQ
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-forest sm:text-3xl">
          Help &amp; Support
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Quick orientation to every module and how the frontend prepares for
          future backend integration.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-3xl border border-olive-border bg-surface p-5 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-sage hover:shadow-[var(--shadow-lift)]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-eucalyptus-soft text-forest">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-3.5 text-sm font-semibold text-forest">{item.title}</h2>
              <p className="mt-1 text-xs text-ink-muted">{item.desc}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-sage-dark group-hover:text-forest">
                Open
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          );
        })}
      </div>

      <Card className="p-5 sm:p-6">
        <div className="flex items-center gap-2.5 border-b border-olive-border/75 pb-3.5">
          <HelpCircle className="h-4.5 w-4.5 text-sage-dark" />
          <h2 className="text-base font-semibold text-forest">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-3 divide-y divide-olive-border/70">
          {FAQS.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={faq.q} className="py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 text-left text-sm font-medium text-forest transition-colors hover:text-sage-dark cursor-pointer focus-olive rounded-lg py-1"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-sage-dark transition-transform duration-200",
                      isOpen && "rotate-180"
                    )}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.24 }}
                      className="overflow-hidden"
                    >
                      <p className="pt-2 pr-6 text-xs leading-relaxed text-ink-muted sm:text-sm">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
