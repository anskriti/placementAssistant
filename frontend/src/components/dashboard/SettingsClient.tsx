"use client";

import { useState } from "react";
import { CheckCircle2, Save, Server, User } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DemoBanner } from "@/components/common/DemoBadge";
import { useToast } from "@/components/ui/Toast";
import { DEMO_STUDENT_PROFILE } from "@/data/mockData";
import { API_CONFIG } from "@/services/api";

export function SettingsClient() {
  const { toast } = useToast();
  const [name, setName] = useState(DEMO_STUDENT_PROFILE.name);
  const [email, setEmail] = useState(DEMO_STUDENT_PROFILE.email);
  const [college, setCollege] = useState(DEMO_STUDENT_PROFILE.college);
  const [degree, setDegree] = useState(DEMO_STUDENT_PROFILE.degree);
  const [branch, setBranch] = useState(DEMO_STUDENT_PROFILE.branch);
  const [year, setYear] = useState(String(DEMO_STUDENT_PROFILE.graduationYear));
  const [reminders, setReminders] = useState({
    deadlines: true,
    interviews: true,
    weeklyPlan: true,
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Preferences saved locally",
      description:
        "Profile updates will sync to Supabase PostgreSQL once the backend API is connected.",
      tone: "success",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-sage-dark">
          Account &amp; Workspace
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-forest sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Manage your student profile, reminder preferences, and backend
          integration status.
        </p>
      </div>

      <DemoBanner description="Changes made here update local React state for preview purposes. No credentials or personal records are transmitted to an external server." />

      <div className="grid gap-5 lg:grid-cols-12">
        <form onSubmit={handleSave} className="space-y-5 lg:col-span-8">
          <Card className="p-5 sm:p-6">
            <div className="flex items-center gap-2.5 border-b border-olive-border/75 pb-3.5">
              <User className="h-4.5 w-4.5 text-sage-dark" />
              <h2 className="text-base font-semibold text-forest">Student Profile</h2>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-forest">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2 text-sm focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-forest">
                  College Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2 text-sm focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-forest">
                  College / University
                </label>
                <input
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  className="w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2 text-sm focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-forest">
                  Degree Programme
                </label>
                <input
                  type="text"
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-eucalyptus"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-forest">
                  Academic Branch
                </label>
                <input
                  type="text"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className="w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-eucalyptus"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-forest">
                  Graduation Year
                </label>
                <input
                  type="text"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-eucalyptus"
                />
              </div>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="text-base font-semibold text-forest">
              Reminder Preferences
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Choose which placement reminders you want surfaced once email/push
              delivery is enabled.
            </p>
            <div className="mt-4 space-y-3">
              {[
                {
                  key: "deadlines" as const,
                  title: "Application Deadlines",
                  desc: "Alert 48 hours before a tracked role closes",
                },
                {
                  key: "interviews" as const,
                  title: "Interview Day Prep",
                  desc: "Surface linked resume notes and practice prompts before panels",
                },
                {
                  key: "weeklyPlan" as const,
                  title: "Weekly Skill Planner Digest",
                  desc: "Summary of completed milestones and next week's focus",
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-olive-border/80 bg-ivory-soft px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-forest">{item.title}</p>
                    <p className="text-xs text-ink-muted">{item.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={reminders[item.key]}
                    onChange={(e) =>
                      setReminders((prev) => ({
                        ...prev,
                        [item.key]: e.target.checked,
                      }))
                    }
                    className="h-4.5 w-4.5 accent-[#263C32] cursor-pointer"
                  />
                </label>
              ))}
            </div>

            <div className="mt-5 flex justify-end">
              <Button type="submit">
                <Save className="h-4 w-4" />
                Save Preferences
              </Button>
            </div>
          </Card>
        </form>

        <Card tone="olive" className="h-fit p-5 sm:p-6 lg:col-span-4 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-ivory">
              <Server className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-forest">
                Backend Integration Status
              </h2>
              <p className="text-[11px] text-ink-muted">
                Prepared for FastAPI + Supabase
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-olive-border bg-surface p-3.5 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-ink-muted">API Base URL</span>
              <span className="font-mono font-medium text-forest">
                {API_CONFIG.isBackendConfigured ? "Configured" : "Not set"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Mode</span>
              <span className="font-medium text-bronze-dark">
                {API_CONFIG.isBackendConfigured ? "Connected" : "Demonstration"}
              </span>
            </div>
          </div>

          <div className="space-y-2 text-xs text-forest">
            <p className="font-semibold">Ready Service Contracts:</p>
            {[
              "/api/v1/resume/analyze",
              "/api/v1/interviews/questions",
              "/api/v1/skills/plan",
              "/api/v1/applications",
            ].map((endpoint) => (
              <div key={endpoint} className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-sage-dark" />
                <code className="font-mono text-[11px]">{endpoint}</code>
              </div>
            ))}
          </div>
          <p className="text-[11px] leading-relaxed text-ink-muted">
            To connect your local FastAPI backend later, set{" "}
            <code className="rounded bg-surface px-1 py-0.5 font-mono text-forest">
              NEXT_PUBLIC_API_BASE_URL
            </code>{" "}
            in <code className="font-mono">.env.local</code>.
          </p>
        </Card>
      </div>
    </div>
  );
}
