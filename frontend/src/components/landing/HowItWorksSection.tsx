"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Compass, LineChart, Mic2, Upload } from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Upload your resume",
    description:
      "Start with your current PDF or DOCX resume and paste a target job description from any campus drive or off-campus role.",
    detail: "Supports PDF & DOCX validation",
    icon: Upload,
  },
  {
    number: "02",
    title: "Analyse your career readiness",
    description:
      "Spot which required and preferred skills are backed by concrete project evidence—and which ones need stronger proof.",
    detail: "Evidence-first skill breakdown",
    icon: LineChart,
  },
  {
    number: "03",
    title: "Practise and improve",
    description:
      "Rehearse technical, HR, and project-based questions while working through focused weekly tasks that close real gaps.",
    detail: "Guided practice & weekly plans",
    icon: Mic2,
  },
  {
    number: "04",
    title: "Track your placement journey",
    description:
      "Manage applications, assessment deadlines, interview panels, and follow-up reminders from one calm command centre.",
    detail: "Full pipeline visibility",
    icon: Compass,
  },
];

export function HowItWorksSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 80%", "end 55%"],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="how-it-works"
      ref={containerRef}
      className="relative overflow-hidden border-y border-olive-border/75 bg-ivory-soft py-20 sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-sage-dots opacity-45"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55 }}
          className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div className="max-w-xl">
            <span className="inline-flex items-center rounded-full border border-eucalyptus bg-eucalyptus-soft/75 px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-forest">
              How It Works
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-forest sm:text-4xl">
              From scattered tabs to a{" "}
              <span className="font-display italic font-normal text-sage-dark">
                clear rhythm.
              </span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ink-muted">
            Four focused steps designed to fit alongside lectures, labs, and
            mid-semester deadlines—no overwhelm, no busywork.
          </p>
        </motion.div>

        <div className="relative mt-14">
          {/* Animated horizontal connecting line (desktop) */}
          <div
            aria-hidden="true"
            className="absolute top-8 right-10 left-10 hidden h-px bg-olive-border lg:block"
          >
            <motion.div
              style={{ scaleX: lineScale, transformOrigin: "left" }}
              className="h-full w-full bg-forest"
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{
                    duration: 0.55,
                    delay: index * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group relative flex flex-col"
                >
                  <div className="relative z-10 mb-5 flex items-center justify-between">
                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-olive-border bg-surface text-forest shadow-[var(--shadow-card)] transition-all duration-300 group-hover:border-forest group-hover:bg-forest group-hover:text-ivory">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="font-display text-3xl italic text-sage/80">
                      {step.number}
                    </span>
                  </div>

                  <div className="flex h-full flex-col justify-between rounded-3xl border border-olive-border/80 bg-surface p-5 shadow-[var(--shadow-card)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-sage/70 group-hover:shadow-[var(--shadow-lift)]">
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight text-forest">
                        {step.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                        {step.description}
                      </p>
                    </div>
                    <p className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.09em] text-sage-dark">
                      <span className="h-1.5 w-1.5 rounded-full bg-bronze" />
                      {step.detail}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
