"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Compass,
  FileCheck2,
  Mic2,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";

const HERO_CONTAINER = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.08 },
  },
};

const HERO_ITEM = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-olive-border/60 bg-ivory pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28"
    >
      {/* Subtle animated gradient backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-sage-grid opacity-65" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-eucalyptus/55 blur-3xl animate-sage-drift"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 -right-24 h-[28rem] w-[28rem] rounded-full bg-olive-pale/80 blur-3xl animate-sage-drift-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-bronze-soft/75 blur-3xl animate-sage-drift"
      />

      {/* Subtle geometric rings */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute right-[4%] top-[8%] hidden h-64 w-64 text-sage/20 lg:block"
        viewBox="0 0 240 240"
        fill="none"
      >
        <circle cx="120" cy="120" r="108" stroke="currentColor" strokeWidth="1" strokeDasharray="4 8" />
        <circle cx="120" cy="120" r="76" stroke="currentColor" strokeWidth="0.9" />
        <circle cx="120" cy="18" r="4" fill="#A58F6A" fillOpacity="0.5" />
      </svg>

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left copy */}
        <motion.div
          variants={HERO_CONTAINER}
          initial="hidden"
          animate="show"
          className="lg:col-span-6"
        >
          <motion.div variants={HERO_ITEM} className="mb-6 inline-flex">
            <span className="inline-flex items-center gap-2 rounded-full border border-eucalyptus bg-surface/85 px-3.5 py-1.5 text-xs font-medium text-forest shadow-sm backdrop-blur-sm">
              <span className="flex h-2 w-2 rounded-full bg-sage" />
              KARMAKHETRA · AI-Powered Career &amp; Placement Assistant
            </span>
          </motion.div>

          <motion.h1
            variants={HERO_ITEM}
            className="text-3xl font-semibold tracking-[-0.025em] text-forest sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]"
          >
            <span className="block">YOUR CAREER.</span>
            <span className="block">YOUR JOURNEY.</span>
            <span className="block text-sage-dark">YOUR FUTURE.</span>
          </motion.h1>

          <motion.p
            variants={HERO_ITEM}
            className="mt-4 font-display text-2xl italic tracking-[-0.01em] text-bronze-dark sm:text-[1.75rem]"
          >
            Where ambition meets opportunity.
          </motion.p>

          <motion.p
            variants={HERO_ITEM}
            className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted sm:text-[1.05rem]"
          >
            Prepare smarter for placements across every academic branch. Analyse
            your resume, practise interviews, identify skill gaps and manage
            every job application in one intelligent platform.
          </motion.p>

          <motion.div
            variants={HERO_ITEM}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <Link href="/dashboard">
              <Button size="lg" className="group rounded-full px-7">
                Get Started
                <ArrowRight className="h-4.5 w-4.5 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </Link>
            <a href="#features">
              <Button
                variant="outline"
                size="lg"
                className="rounded-full px-6 border-olive-border bg-surface/85"
              >
                Explore Features
              </Button>
            </a>
          </motion.div>

          {/* Compact calm metrics */}
          <motion.div
            variants={HERO_ITEM}
            className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-olive-border/80 pt-6"
          >
            <div>
              <p className="text-2xl font-semibold tracking-tight text-forest tabular-nums">
                <AnimatedNumber value={4} />
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">Core prep modules</p>
            </div>
            <div>
              <p className="text-2xl font-semibold tracking-tight text-forest tabular-nums">
                <AnimatedNumber value={3} />
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">Interview tracks</p>
            </div>
            <div>
              <p className="text-2xl font-semibold tracking-tight text-forest tabular-nums">
                <AnimatedNumber value={100} suffix="%" />
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">All-branch ready</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Right animated dashboard preview */}
        <motion.div
          initial={{ opacity: 0, y: 26, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative lg:col-span-6"
        >
          {/* Floating badge top-right */}
          <motion.div
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.55, duration: 0.5 }}
            className="animate-float-gentle absolute -top-5 -right-2 z-20 hidden rounded-2xl border border-eucalyptus bg-surface/95 px-3.5 py-2.5 shadow-[var(--shadow-floating)] backdrop-blur-md sm:flex sm:items-center sm:gap-2.5"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-status-found-bg text-status-found">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[11px] font-medium text-ink-muted">Resume Match</p>
              <p className="text-sm font-semibold text-forest tabular-nums">76% · Sample Preview</p>
            </div>
          </motion.div>

          {/* Main preview window */}
          <div className="relative overflow-hidden rounded-[2rem] border border-olive-border bg-surface/95 p-4 shadow-[var(--shadow-floating)] backdrop-blur-md sm:p-5">
            {/* Window header */}
            <div className="flex items-center justify-between border-b border-olive-border/70 pb-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-olive-pale" />
                <span className="h-2.5 w-2.5 rounded-full bg-eucalyptus" />
                <span className="h-2.5 w-2.5 rounded-full bg-sage" />
                <span className="ml-2 text-xs font-medium tracking-[0.06em] text-ink-muted">
                  KARMAKHETRA · Preview
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-bronze-soft px-2 py-0.5 text-[10px] font-medium text-bronze-dark">
                <Sparkles className="h-2.5 w-2.5" />
                Sample UI
              </span>
            </div>

            {/* Inner dashboard bento */}
            <div className="mt-4 grid gap-3 sm:grid-cols-12">
              {/* Top hero readiness card */}
              <div className="rounded-2xl border border-forest/10 bg-gradient-to-br from-forest to-forest-soft p-4 text-ivory sm:col-span-7">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.1em] text-eucalyptus">
                      Placement Readiness
                    </p>
                    <p className="mt-1.5 text-3xl font-semibold tracking-tight tabular-nums">
                      76<span className="text-lg text-eucalyptus">%</span>
                    </p>
                  </div>
                  <span className="rounded-xl bg-ivory/12 p-2 text-eucalyptus">
                    <TrendingUp className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-ivory/15">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: "76%" }}
                    transition={{ duration: 1.1, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-eucalyptus"
                  />
                </div>
                <p className="mt-2.5 text-[11px] text-ivory/80">
                  4 required skills evidenced · 2 ready to strengthen
                </p>
              </div>

              {/* Interview coach mini card */}
              <div className="flex flex-col justify-between rounded-2xl border border-eucalyptus/90 bg-eucalyptus-soft/75 p-4 sm:col-span-5">
                <div className="flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-surface text-forest shadow-xs">
                    <Mic2 className="h-4 w-4" />
                  </span>
                  <span className="text-[11px] font-medium text-sage-dark">HR · Tech</span>
                </div>
                <div className="mt-4">
                  <p className="text-xs font-medium text-forest">Mock Interview</p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">
                    Avg sample score <span className="font-semibold text-forest">81/100</span>
                  </p>
                </div>
              </div>

              {/* Skill evidence bar list */}
              <div className="rounded-2xl border border-olive-border/80 bg-ivory-soft p-3.5 sm:col-span-6">
                <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-forest">
                  <FileCheck2 className="h-3.5 w-3.5 text-sage-dark" />
                  Skill Evidence
                </div>
                <div className="space-y-2.5">
                  {[
                    { name: "TypeScript & React", pct: 94, tone: "bg-status-found" },
                    { name: "PostgreSQL & SQL", pct: 62, tone: "bg-bronze" },
                    { name: "Docker & CI/CD", pct: 22, tone: "bg-status-missing" },
                  ].map((s, idx) => (
                    <div key={s.name}>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-ink/85">{s.name}</span>
                        <span className="font-medium text-ink-muted tabular-nums">{s.pct}%</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-olive-pale">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${s.pct}%` }}
                          transition={{
                            duration: 0.85,
                            delay: 0.55 + idx * 0.12,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={`h-full rounded-full ${s.tone}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active applications mini list */}
              <div className="rounded-2xl border border-olive-border/80 bg-ivory-soft p-3.5 sm:col-span-6">
                <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-forest">
                  <Compass className="h-3.5 w-3.5 text-sage-dark" />
                  Active Drives
                </div>
                <div className="space-y-2">
                  {[
                    { co: "Northwind Systems", stage: "Interview", cls: "bg-[#DCE7DF] text-forest" },
                    { co: "Kestrel Health", stage: "Assessment", cls: "bg-bronze-soft text-bronze-dark" },
                    { co: "Alder Cloud", stage: "Offered", cls: "bg-forest text-ivory" },
                  ].map((item) => (
                    <div
                      key={item.co}
                      className="flex items-center justify-between rounded-xl border border-olive-border/60 bg-surface px-2.5 py-1.5"
                    >
                      <span className="truncate text-[11px] font-medium text-ink">{item.co}</span>
                      <span
                        className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${item.cls}`}
                      >
                        {item.stage}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Floating badge bottom-left */}
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7, duration: 0.5 }}
            className="animate-float-gentle-delayed absolute -bottom-5 -left-3 z-20 hidden rounded-2xl border border-olive-border bg-surface/95 px-3.5 py-2.5 shadow-[var(--shadow-floating)] backdrop-blur-md sm:flex sm:items-center sm:gap-2.5"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-bronze-soft text-bronze-dark">
              <CalendarClock className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[11px] font-medium text-ink-muted">Next Reminder</p>
              <p className="text-xs font-semibold text-forest">Northwind Round 1 · 26 Dec</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
