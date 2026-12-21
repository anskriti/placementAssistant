"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Check,
  Clock,
  ExternalLink,
  FolderKanban,
  Sparkles,
  Target,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { DemoBanner } from "@/components/common/DemoBadge";
import { useToast } from "@/components/ui/Toast";
import {
  DEMO_PROJECT_RECOMMENDATIONS,
  DEMO_SKILL_GAPS,
  DEMO_WEEKLY_PLAN,
} from "@/data/mockData";
import { cn, PRIORITY_META } from "@/lib/utils";
import type { SkillPriority, WeeklyPlanTask } from "@/types";

type PriorityFilter = "all" | SkillPriority;

const TASK_TYPE_STYLE: Record<WeeklyPlanTask["type"], string> = {
  study: "bg-eucalyptus-soft text-forest",
  practice: "bg-bronze-soft text-bronze-dark",
  project: "bg-[#DCE7DF] text-forest",
  review: "bg-ivory-deep text-ink",
};

export function SkillPlannerClient() {
  const { toast } = useToast();
  const [tasks, setTasks] = useState<WeeklyPlanTask[]>(DEMO_WEEKLY_PLAN);
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");
  const [activeWeek, setActiveWeek] = useState<number | "all">("all");

  const toggleTask = (id: string) => {
    setTasks((prev) => {
      const next = prev.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      );
      const updated = next.find((t) => t.id === id);
      if (updated) {
        toast({
          title: updated.completed ? "Task marked completed" : "Task reopened",
          description: updated.title,
          tone: updated.completed ? "success" : "info",
        });
      }
      return next;
    });
  };

  const completedCount = tasks.filter((t) => t.completed).length;
  const completionPct = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;

  const filteredGaps = useMemo(
    () =>
      DEMO_SKILL_GAPS.filter((g) =>
        priorityFilter === "all" ? true : g.priority === priorityFilter
      ),
    [priorityFilter]
  );

  const weekGroups = useMemo(() => {
    const map = new Map<number, { title: string; items: WeeklyPlanTask[] }>();
    tasks.forEach((task) => {
      if (activeWeek !== "all" && task.week !== activeWeek) return;
      const existing = map.get(task.week);
      if (existing) {
        existing.items.push(task);
      } else {
        map.set(task.week, { title: task.weekTitle, items: [task] });
      }
    });
    return Array.from(map.entries()).sort(([a], [b]) => a - b);
  }, [tasks, activeWeek]);

  const totalGapHours = DEMO_SKILL_GAPS.reduce(
    (sum, item) => sum + item.estimatedHours,
    0
  );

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
          Turn missing skills into calm, checkable weekly milestones, curated
          learning resources, and portfolio-ready exercises.
        </p>
      </div>

      <DemoBanner
        title="Interactive Sample Plan"
        description="Task completion updates your live progress ring and plan counters locally. Personalised roadmap generation will connect to FastAPI + Gemini API."
      />

      {/* Summary Hero */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card
          tone="forest"
          className="flex flex-col items-center justify-between gap-6 p-6 sm:flex-row lg:col-span-7"
        >
          <div className="text-center sm:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ivory/12 px-3 py-1 text-[11px] font-medium text-eucalyptus">
              <Sparkles className="h-3.5 w-3.5" />
              3-Week Placement Sprint
            </span>
            <h2 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl">
              {completedCount} of {tasks.length} milestones complete
            </h2>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-ivory/80 sm:text-sm">
              Check off weekly tasks as you finish them—consistent 45-minute
              blocks build genuine interview confidence faster than cramming.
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
                {DEMO_SKILL_GAPS.length}
              </p>
              <p className="text-xs font-medium text-forest">Identified Skill Gaps</p>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                {DEMO_SKILL_GAPS.filter((g) => g.priority === "high").length} high
                priority focus areas
              </p>
            </div>
          </Card>

          <Card className="flex flex-col justify-between p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-bronze-soft text-bronze-dark">
              <Clock className="h-5 w-5" />
            </span>
            <div className="mt-4">
              <p className="text-2xl font-semibold text-forest tabular-nums">
                {totalGapHours} hrs
              </p>
              <p className="text-xs font-medium text-forest">Estimated Effort</p>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                Spread comfortably across 3 weeks
              </p>
            </div>
          </Card>
        </div>
      </div>

      {/* Weekly Learning Plan */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-forest">
              Weekly Learning Plan
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Click any task card to toggle completion status
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["all", 1, 2, 3] as const).map((wk) => (
              <button
                key={String(wk)}
                type="button"
                onClick={() => setActiveWeek(wk)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  activeWeek === wk
                    ? "bg-forest text-ivory"
                    : "border border-olive-border bg-ivory-soft text-ink-muted hover:text-forest"
                )}
              >
                {wk === "all" ? "All Weeks" : `Week ${wk}`}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 space-y-5">
          {weekGroups.map(([weekNum, group]) => {
            const wkDone = group.items.filter((i) => i.completed).length;
            const wkPct = Math.round((wkDone / group.items.length) * 100);
            return (
              <div
                key={weekNum}
                className="rounded-2xl border border-olive-border/80 bg-ivory-soft p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-sage-dark">
                      Week 0{weekNum}
                    </p>
                    <h3 className="text-sm font-semibold text-forest">
                      {group.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-olive-pale sm:block">
                      <motion.div
                        animate={{ width: `${wkPct}%` }}
                        transition={{ duration: 0.45 }}
                        className="h-full rounded-full bg-forest"
                      />
                    </div>
                    <span className="text-xs font-semibold text-forest tabular-nums">
                      {wkDone}/{group.items.length} done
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
                        "group flex w-full items-start gap-3.5 rounded-2xl border p-3.5 text-left transition-all cursor-pointer focus-olive",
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
                        {task.completed && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={cn(
                              "text-sm font-medium transition-colors",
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
                        <p className="mt-1 text-xs text-ink-muted">{task.notes}</p>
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
              Current vs target readiness with practical exercises you can cite in
              interviews
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["all", "high", "medium", "low"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setPriorityFilter(key)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer",
                  priorityFilter === key
                    ? "bg-forest text-ivory"
                    : "border border-olive-border bg-surface text-ink-muted hover:text-forest"
                )}
              >
                {key === "all" ? "All Priorities" : `${key}`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filteredGaps.map((gap) => {
            const meta = PRIORITY_META[gap.priority];
            return (
              <Card key={gap.id} className="flex flex-col justify-between p-5 sm:p-6" hoverable>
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

                  {/* Dual target meter */}
                  <div className="mt-4">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-ink-muted">
                        Current: <strong className="text-forest">{gap.currentLevel}%</strong>
                      </span>
                      <span className="text-ink-muted">
                        Target: <strong className="text-sage-dark">{gap.targetLevel}%</strong> ·{" "}
                        {gap.estimatedHours} hrs
                      </span>
                    </div>
                    <div className="relative mt-1.5 h-2 w-full overflow-hidden rounded-full bg-olive-pale">
                      <div
                        className="absolute inset-y-0 left-0 rounded-full bg-eucalyptus"
                        style={{ width: `${gap.targetLevel}%` }}
                      />
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${gap.currentLevel}%` }}
                        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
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

                <div className="mt-4 border-t border-olive-border/75 pt-3.5">
                  <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-forest">
                    <BookOpen className="h-3.5 w-3.5 text-sage-dark" />
                    Recommended Resources
                  </p>
                  <div className="space-y-1.5">
                    {gap.resources.map((res) => (
                      <a
                        key={res.id}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 rounded-xl border border-olive-border/65 bg-ivory-soft px-3 py-2 text-xs text-forest transition-colors hover:border-sage hover:bg-eucalyptus-soft/50"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium">{res.title}</p>
                          <p className="text-[10px] text-ink-muted">
                            {res.provider} · {res.format} · {res.duration}
                          </p>
                        </div>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-sage-dark" />
                      </a>
                    ))}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Project Recommendations */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <FolderKanban className="h-5 w-5 text-sage-dark" />
          <h2 className="text-lg font-semibold tracking-tight text-forest">
            Recommended Mini-Projects
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {DEMO_PROJECT_RECOMMENDATIONS.map((proj) => (
            <Card
              key={proj.id}
              tone="olive"
              className="flex flex-col justify-between p-5"
              hoverable
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-surface px-2.5 py-0.5 text-[10px] font-medium text-forest border border-olive-border">
                    {proj.difficulty}
                  </span>
                  <span className="text-[11px] text-ink-muted">{proj.duration}</span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-forest">
                  {proj.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink/80">
                  {proj.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {proj.skillsCovered.map((sk) => (
                    <span
                      key={sk}
                      className="rounded-md bg-surface/80 px-2 py-0.5 text-[10px] font-medium text-sage-dark"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
              <p className="mt-4 border-t border-olive-border/80 pt-3 text-[11px] leading-relaxed text-forest">
                <strong>Outcome:</strong> {proj.outcome}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
