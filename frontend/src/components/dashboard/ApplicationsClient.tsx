"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  BriefcaseBusiness,
  Calendar,
  Clock,
  Edit3,
  History,
  MapPin,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { DemoBanner } from "@/components/common/DemoBadge";
import { useToast } from "@/components/ui/Toast";
import { DEMO_APPLICATIONS } from "@/data/mockData";
import {
  APPLICATION_STATUS_META,
  cn,
  formatReadableDate,
} from "@/lib/utils";
import type {
  ApplicationStatus,
  CreateApplicationPayload,
  JobApplication,
} from "@/types";

const STORAGE_KEY = "karmakhetra-placement-applications-v1";

const ALL_STATUSES: ApplicationStatus[] = [
  "interested",
  "applied",
  "assessment",
  "interview",
  "offered",
  "rejected",
];

const EMPTY_FORM: CreateApplicationPayload = {
  company: "",
  role: "",
  location: "",
  workMode: "Hybrid",
  compensation: "",
  source: "Campus Portal",
  appliedDate: "2026-12-21",
  deadline: "2027-01-05",
  interviewDate: "",
  followUpDate: "",
  status: "applied",
  notes: "",
};

export function ApplicationsClient() {
  const { toast } = useToast();
  const nextIdRef = useRef(100);

  const [applications, setApplications] =
    useState<JobApplication[]>(DEMO_APPLICATIONS);
  const hydratedRef = useRef(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "all">(
    "all"
  );

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] =
    useState<CreateApplicationPayload>(EMPTY_FORM);

  const [viewingApp, setViewingApp] = useState<JobApplication | null>(null);
  const [deletingApp, setDeletingApp] = useState<JobApplication | null>(null);

  // Safely read localStorage after mount (Next.js 16 cacheComponents safe)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as JobApplication[];
          if (Array.isArray(parsed)) {
            setApplications(parsed);
          }
        }
      } catch {
        // Ignore storage errors
      } finally {
        hydratedRef.current = true;
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
    } catch {
      // Ignore storage errors
    }
  }, [applications]);

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesStatus =
        statusFilter === "all" ? true : app.status === statusFilter;
      const matchesSearch =
        !q ||
        app.company.toLowerCase().includes(q) ||
        app.role.toLowerCase().includes(q) ||
        app.location.toLowerCase().includes(q) ||
        app.source.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [applications, searchQuery, statusFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setFormState(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEditModal = (app: JobApplication) => {
    setEditingId(app.id);
    setFormState({
      company: app.company,
      role: app.role,
      location: app.location,
      workMode: app.workMode,
      compensation: app.compensation ?? "",
      source: app.source,
      appliedDate: app.appliedDate,
      deadline: app.deadline,
      interviewDate: app.interviewDate ?? "",
      followUpDate: app.followUpDate ?? "",
      status: app.status,
      notes: app.notes,
    });
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.company.trim() || !formState.role.trim()) return;

    const todayIso = new Date().toISOString().slice(0, 10);

    if (editingId) {
      setApplications((prev) =>
        prev.map((app) => {
          if (app.id !== editingId) return app;
          const statusChanged = app.status !== formState.status;
          const nextHistory = statusChanged
            ? [
                ...app.history,
                {
                  id: `ev-${nextIdRef.current++}`,
                  date: todayIso,
                  label: `Status updated to ${APPLICATION_STATUS_META[formState.status].label}`,
                  status: formState.status,
                },
              ]
            : app.history;
          return {
            ...app,
            ...formState,
            company: formState.company.trim(),
            role: formState.role.trim(),
            location: formState.location.trim() || "TBD",
            interviewDate: formState.interviewDate || undefined,
            followUpDate: formState.followUpDate || undefined,
            compensation: formState.compensation?.trim() || undefined,
            history: nextHistory,
          };
        })
      );
      toast({
        title: "Application updated",
        description: `${formState.company.trim()} · ${formState.role.trim()}`,
      });
    } else {
      const newApp: JobApplication = {
        id: `app-${nextIdRef.current++}`,
        company: formState.company.trim(),
        role: formState.role.trim(),
        location: formState.location.trim() || "TBD",
        workMode: formState.workMode,
        compensation: formState.compensation?.trim() || undefined,
        source: formState.source.trim() || "Direct",
        appliedDate: formState.appliedDate || todayIso,
        deadline: formState.deadline || todayIso,
        interviewDate: formState.interviewDate || undefined,
        followUpDate: formState.followUpDate || undefined,
        status: formState.status,
        notes: formState.notes.trim(),
        history: [
          {
            id: `ev-${nextIdRef.current++}`,
            date: formState.appliedDate || todayIso,
            label: `Added as ${APPLICATION_STATUS_META[formState.status].label}`,
            status: formState.status,
          },
        ],
      };
      setApplications((prev) => [newApp, ...prev]);
      toast({
        title: "Application added",
        description: `${newApp.company} saved to your local tracker.`,
      });
    }

    setFormOpen(false);
  };

  const handleStatusChange = (appId: string, nextStatus: ApplicationStatus) => {
    const todayIso = new Date().toISOString().slice(0, 10);
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== appId || app.status === nextStatus) return app;
        return {
          ...app,
          status: nextStatus,
          history: [
            ...app.history,
            {
              id: `ev-${nextIdRef.current++}`,
              date: todayIso,
              label: `Moved to ${APPLICATION_STATUS_META[nextStatus].label}`,
              status: nextStatus,
            },
          ],
        };
      })
    );
    toast({
      title: "Status updated",
      description: `Changed to ${APPLICATION_STATUS_META[nextStatus].label}.`,
      tone: "info",
    });
  };

  const confirmDelete = () => {
    if (!deletingApp) return;
    setApplications((prev) => prev.filter((a) => a.id !== deletingApp.id));
    if (viewingApp?.id === deletingApp.id) setViewingApp(null);
    toast({
      title: "Application removed",
      description: `${deletingApp.company} was deleted from your local list.`,
      tone: "warning",
    });
    setDeletingApp(null);
  };

  const resetToDemo = () => {
    setApplications(DEMO_APPLICATIONS);
    setStatusFilter("all");
    setSearchQuery("");
    toast({
      title: "Sample records restored",
      description: "Tracker reset to the 6 demonstration applications.",
      tone: "info",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-sage-dark">
            Module 04 · Pipeline Control
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-forest sm:text-3xl">
            Job Application Tracker
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Save roles, update statuses, track deadlines, and maintain a clean
            history for every placement drive.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={resetToDemo}>
            Reset Sample Data
          </Button>
          <Button size="sm" onClick={openAddModal}>
            <Plus className="h-4 w-4" />
            Add Application
          </Button>
        </div>
      </div>

      <DemoBanner
        title="Client-Side Storage Mode"
        description="Adding, editing, status changes, and deletions work immediately and persist in your browser's localStorage until Supabase PostgreSQL + FastAPI are connected."
      />

      {/* Pipeline status chips */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {ALL_STATUSES.map((st) => {
          const meta = APPLICATION_STATUS_META[st];
          const count = applications.filter((a) => a.status === st).length;
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(active ? "all" : st)}
              className={cn(
                "flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all cursor-pointer focus-olive",
                active
                  ? "border-forest bg-forest text-ivory shadow-sm"
                  : "border-olive-border bg-surface hover:border-sage hover:bg-ivory-soft"
              )}
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    active ? "bg-eucalyptus" : meta.dotClass
                  )}
                />
                <span className="text-lg font-semibold tabular-nums">{count}</span>
              </div>
              <span
                className={cn(
                  "mt-2 text-xs font-medium",
                  active ? "text-ivory/90" : "text-ink-muted"
                )}
              >
                {meta.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & filter bar */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-subtle"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search company, role, location, or source..."
              aria-label="Search job applications"
              className="w-full rounded-xl border border-olive-border bg-ivory-soft py-2 pr-3.5 pl-10 text-sm text-ink placeholder:text-ink-subtle focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                statusFilter === "all"
                  ? "bg-forest text-ivory"
                  : "border border-olive-border bg-ivory-soft text-ink-muted hover:text-forest"
              )}
            >
              All ({applications.length})
            </button>
            <span className="ml-1 text-xs text-ink-muted tabular-nums">
              Showing {filteredApps.length}
            </span>
          </div>
        </div>
      </Card>

      {/* Applications Table (Desktop) & Cards (Mobile) */}
      {filteredApps.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-eucalyptus-soft text-forest">
            <BriefcaseBusiness className="h-6 w-6" />
          </span>
          <h3 className="mt-4 text-base font-semibold text-forest">
            No matching applications
          </h3>
          <p className="mt-1 max-w-sm text-sm text-ink-muted">
            Adjust your search or status filter, or add a new company to start
            tracking your pipeline.
          </p>
          <div className="mt-5 flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
              }}
            >
              Clear Filters
            </Button>
            <Button size="sm" onClick={openAddModal}>
              <Plus className="h-4 w-4" />
              Add Application
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {/* Desktop table */}
          <Card className="hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-olive-border bg-ivory-soft text-[11px] font-semibold uppercase tracking-[0.09em] text-ink-muted">
                  <tr>
                    <th className="px-5 py-3.5">Company &amp; Role</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Applied</th>
                    <th className="px-4 py-3.5">Deadline</th>
                    <th className="px-4 py-3.5">Interview / Follow-up</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-olive-border/65">
                  {filteredApps.map((app) => {
                    const meta = APPLICATION_STATUS_META[app.status];
                    return (
                      <motion.tr
                        key={app.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="transition-colors hover:bg-ivory-soft/75"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-start gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-eucalyptus-soft text-xs font-semibold text-forest">
                              {app.company.slice(0, 2).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <p className="font-semibold text-forest">
                                {app.company}
                              </p>
                              <p className="text-xs text-ink-muted">{app.role}</p>
                              <p className="mt-0.5 text-[11px] text-ink-subtle">
                                {app.location} · {app.workMode}
                                {app.compensation ? ` · ${app.compensation}` : ""}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <select
                            value={app.status}
                            aria-label={`Change status for ${app.company}`}
                            onChange={(e) =>
                              handleStatusChange(
                                app.id,
                                e.target.value as ApplicationStatus
                              )
                            }
                            className={cn(
                              "cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium focus-olive",
                              meta.badgeClass
                            )}
                          >
                            {ALL_STATUSES.map((s) => (
                              <option
                                key={s}
                                value={s}
                                className="bg-surface text-ink"
                              >
                                {APPLICATION_STATUS_META[s].label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-4 text-xs text-ink-muted whitespace-nowrap">
                          {formatReadableDate(app.appliedDate)}
                        </td>
                        <td className="px-4 py-4 text-xs text-ink whitespace-nowrap font-medium">
                          {formatReadableDate(app.deadline)}
                        </td>
                        <td className="px-4 py-4 text-xs">
                          {app.interviewDate ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-eucalyptus-soft px-2.5 py-0.5 font-medium text-forest whitespace-nowrap">
                              <Calendar className="h-3 w-3" />
                              {formatReadableDate(app.interviewDate)}
                            </span>
                          ) : app.followUpDate ? (
                            <span className="inline-flex items-center gap-1 text-bronze-dark whitespace-nowrap">
                              <Clock className="h-3 w-3" />
                              Follow up {formatReadableDate(app.followUpDate)}
                            </span>
                          ) : (
                            <span className="text-ink-subtle">—</span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setViewingApp(app)}
                              className="rounded-lg p-2 text-ink-muted transition-colors hover:bg-eucalyptus-soft hover:text-forest cursor-pointer"
                              aria-label={`View history for ${app.company}`}
                            >
                              <History className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(app)}
                              className="rounded-lg p-2 text-ink-muted transition-colors hover:bg-eucalyptus-soft hover:text-forest cursor-pointer"
                              aria-label={`Edit ${app.company}`}
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingApp(app)}
                              className="rounded-lg p-2 text-ink-muted transition-colors hover:bg-status-missing-bg hover:text-status-missing cursor-pointer"
                              aria-label={`Delete ${app.company}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile & tablet cards */}
          <div className="grid gap-3.5 md:grid-cols-2 lg:hidden">
            {filteredApps.map((app) => {
              const meta = APPLICATION_STATUS_META[app.status];
              return (
                <Card key={app.id} className="p-4 sm:p-5 space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-forest">
                        {app.company}
                      </h3>
                      <p className="truncate text-xs text-ink-muted">{app.role}</p>
                    </div>
                    <select
                      value={app.status}
                      aria-label={`Change status for ${app.company}`}
                      onChange={(e) =>
                        handleStatusChange(
                          app.id,
                          e.target.value as ApplicationStatus
                        )
                      }
                      className={cn(
                        "shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium",
                        meta.badgeClass
                      )}
                    >
                      {ALL_STATUSES.map((s) => (
                        <option key={s} value={s} className="bg-surface text-ink">
                          {APPLICATION_STATUS_META[s].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-sage-dark" />
                      {app.location} · {app.workMode}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-sage-dark" />
                      Due {formatReadableDate(app.deadline)}
                    </span>
                  </div>

                  {app.notes && (
                    <p className="rounded-xl bg-ivory-soft p-2.5 text-xs text-ink/85">
                      {app.notes}
                    </p>
                  )}

                  <div className="flex items-center justify-between border-t border-olive-border/70 pt-3">
                    <button
                      type="button"
                      onClick={() => setViewingApp(app)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-forest"
                    >
                      <History className="h-3.5 w-3.5" />
                      History ({app.history.length})
                    </button>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditModal(app)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setDeletingApp(app)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? "Edit Application" : "Add New Application"}
        description="Saved locally in your browser during frontend demonstration mode."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-forest">
                Company Name *
              </label>
              <input
                type="text"
                required
                value={formState.company}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, company: e.target.value }))
                }
                placeholder="e.g. Northwind Systems"
                className="w-full rounded-xl border border-olive-border bg-surface px-3 py-2 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-eucalyptus"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-forest">
                Job Role *
              </label>
              <input
                type="text"
                required
                value={formState.role}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, role: e.target.value }))
                }
                placeholder="e.g. Graduate Software Engineer"
                className="w-full rounded-xl border border-olive-border bg-surface px-3 py-2 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-eucalyptus"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-forest">
                Location
              </label>
              <input
                type="text"
                value={formState.location}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, location: e.target.value }))
                }
                placeholder="e.g. Bengaluru"
                className="w-full rounded-xl border border-olive-border bg-surface px-3 py-2 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-eucalyptus"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-forest">
                Work Mode
              </label>
              <select
                value={formState.workMode}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    workMode: e.target.value as CreateApplicationPayload["workMode"],
                  }))
                }
                className="w-full rounded-xl border border-olive-border bg-surface px-3 py-2 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-eucalyptus"
              >
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
                <option value="Remote">Remote</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-forest">
                Application Status
              </label>
              <select
                value={formState.status}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    status: e.target.value as ApplicationStatus,
                  }))
                }
                className="w-full rounded-xl border border-olive-border bg-surface px-3 py-2 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-eucalyptus"
              >
                {ALL_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {APPLICATION_STATUS_META[st].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-forest">
                Source / Channel
              </label>
              <input
                type="text"
                value={formState.source}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, source: e.target.value }))
                }
                placeholder="Campus Portal, Referral, LinkedIn"
                className="w-full rounded-xl border border-olive-border bg-surface px-3 py-2 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-eucalyptus"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-forest">
                Application Date
              </label>
              <input
                type="date"
                value={formState.appliedDate}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, appliedDate: e.target.value }))
                }
                className="w-full rounded-xl border border-olive-border bg-surface px-3 py-2 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-eucalyptus"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-forest">
                Deadline
              </label>
              <input
                type="date"
                value={formState.deadline}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, deadline: e.target.value }))
                }
                className="w-full rounded-xl border border-olive-border bg-surface px-3 py-2 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-eucalyptus"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-forest">
                Interview Date (optional)
              </label>
              <input
                type="date"
                value={formState.interviewDate}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, interviewDate: e.target.value }))
                }
                className="w-full rounded-xl border border-olive-border bg-surface px-3 py-2 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-eucalyptus"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-forest">
                Follow-Up Reminder (optional)
              </label>
              <input
                type="date"
                value={formState.followUpDate}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, followUpDate: e.target.value }))
                }
                className="w-full rounded-xl border border-olive-border bg-surface px-3 py-2 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-eucalyptus"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-forest">
              Compensation (optional)
            </label>
            <input
              type="text"
              value={formState.compensation}
              onChange={(e) =>
                setFormState((s) => ({ ...s, compensation: e.target.value }))
              }
              placeholder="e.g. ₹12 LPA or ₹40k / mo"
              className="w-full rounded-xl border border-olive-border bg-surface px-3 py-2 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-eucalyptus"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-forest">
              Preparation Notes
            </label>
            <textarea
              rows={3}
              value={formState.notes}
              onChange={(e) =>
                setFormState((s) => ({ ...s, notes: e.target.value }))
              }
              placeholder="Topics to revise, interviewer notes, resume version sent..."
              className="w-full rounded-xl border border-olive-border bg-surface px-3 py-2 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-eucalyptus"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-olive-border/75 pt-4">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingId ? "Save Changes" : "Add Application"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* History / Details Modal */}
      <Modal
        open={Boolean(viewingApp)}
        onClose={() => setViewingApp(null)}
        title={viewingApp?.company ?? ""}
        description={viewingApp?.role ?? ""}
      >
        {viewingApp && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-olive-border bg-surface p-4 text-xs">
              <div>
                <p className="text-ink-muted">Location</p>
                <p className="mt-0.5 font-medium text-forest">
                  {viewingApp.location} ({viewingApp.workMode})
                </p>
              </div>
              <div>
                <p className="text-ink-muted">Source</p>
                <p className="mt-0.5 font-medium text-forest">{viewingApp.source}</p>
              </div>
              <div>
                <p className="text-ink-muted">Deadline</p>
                <p className="mt-0.5 font-medium text-forest">
                  {formatReadableDate(viewingApp.deadline)}
                </p>
              </div>
              <div>
                <p className="text-ink-muted">Follow-Up</p>
                <p className="mt-0.5 font-medium text-forest">
                  {formatReadableDate(viewingApp.followUpDate)}
                </p>
              </div>
            </div>

            {viewingApp.notes && (
              <div className="rounded-2xl border border-olive-border bg-ivory-soft p-4 text-xs leading-relaxed text-ink">
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.09em] text-sage-dark">
                  Notes
                </p>
                {viewingApp.notes}
              </div>
            )}

            <div>
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.09em] text-forest">
                Application History
              </p>
              <div className="space-y-2.5 border-l-2 border-eucalyptus pl-4">
                {viewingApp.history.map((ev) => (
                  <div key={ev.id} className="relative">
                    <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-ivory-soft bg-forest" />
                    <p className="text-xs font-semibold text-forest">{ev.label}</p>
                    <p className="text-[11px] text-ink-muted">
                      {formatReadableDate(ev.date)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deletingApp)}
        onClose={() => setDeletingApp(null)}
        title="Remove Application?"
        description="This action removes the record from your local browser storage."
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-ink">
          Are you sure you want to delete{" "}
          <strong className="text-forest">{deletingApp?.company}</strong> —{" "}
          {deletingApp?.role}?
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeletingApp(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            Delete Record
          </Button>
        </div>
      </Modal>
    </div>
  );
}
