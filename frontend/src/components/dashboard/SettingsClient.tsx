"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Loader2,
  LogOut,
  RefreshCw,
  Save,
  Server,
  Unlink,
  User,
} from "lucide-react";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import {
  API_CONFIG,
  calendarService,
  healthService,
  type GoogleCalendarStatus,
} from "@/services/api";
import { formatReadableDate } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

interface ReminderPreferences {
  deadline: boolean;
  interview: boolean;
  follow_up: boolean;
}

const DEFAULT_REMINDERS: ReminderPreferences = {
  deadline: true,
  interview: true,
  follow_up: true,
};

const DISCONNECTED_STATUS: GoogleCalendarStatus = {
  connected: false,
  google_email: null,
  connected_at: null,
};

const REMINDER_ITEMS: {
  key: keyof ReminderPreferences;
  title: string;
  desc: string;
}[] = [
  {
    key: "deadline",
    title: "Application Deadline Reminders",
    desc: "Creates a Google Calendar reminder 48 hours before each deadline.",
  },
  {
    key: "interview",
    title: "Interview Reminders",
    desc: "Creates a Google Calendar reminder 24 hours before each interview.",
  },
  {
    key: "follow_up",
    title: "Application Follow-up Reminders",
    desc: "Creates a Google Calendar reminder on each selected follow-up date.",
  },
];

function extractMetadataString(
  metadata: Record<string, unknown> | undefined,
  key: string
): string {
  const value = metadata?.[key];
  return typeof value === "string" ? value : "";
}

function extractReminders(
  metadata: Record<string, unknown> | undefined
): ReminderPreferences {
  const saved = metadata?.reminder_preferences;
  if (!saved || typeof saved !== "object") {
    return DEFAULT_REMINDERS;
  }
  const prefs = saved as Record<string, unknown>;
  return {
    deadline:
      typeof prefs.deadline === "boolean"
        ? prefs.deadline
        : DEFAULT_REMINDERS.deadline,
    interview:
      typeof prefs.interview === "boolean"
        ? prefs.interview
        : DEFAULT_REMINDERS.interview,
    follow_up:
      typeof prefs.follow_up === "boolean"
        ? prefs.follow_up
        : DEFAULT_REMINDERS.follow_up,
  };
}

export function SettingsClient() {
  const { toast } = useToast();
  const router = useRouter();

  // Authenticated profile state (loaded strictly from Supabase)
  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [college, setCollege] = useState("");
  const [degree, setDegree] = useState("");
  const [branch, setBranch] = useState("");
  const [year, setYear] = useState("");

  const [reminders, setReminders] =
    useState<ReminderPreferences>(DEFAULT_REMINDERS);

  // Account & backend status
  const [signingOut, setSigningOut] = useState(false);
  const [backendStatus, setBackendStatus] = useState<
    "checking" | "online" | "unreachable" | "unconfigured"
  >(API_CONFIG.isBackendConfigured ? "checking" : "unconfigured");

  // Google Calendar state
  const [calendarStatus, setCalendarStatus] =
    useState<GoogleCalendarStatus>(DISCONNECTED_STATUS);
  const [calendarLoading, setCalendarLoading] = useState(true);
  const [calendarError, setCalendarError] = useState<string | null>(null);
  const [connectingCalendar, setConnectingCalendar] = useState(false);
  const [disconnectingCalendar, setDisconnectingCalendar] = useState(false);
  const handledCallbackRef = useRef(false);

  const applyUserToState = useCallback(
    (user: {
      email?: string;
      user_metadata?: Record<string, unknown>;
    }) => {
      const metadata = user.user_metadata;
      setName(extractMetadataString(metadata, "full_name"));
      setEmail(user.email ?? "");
      setCollege(extractMetadataString(metadata, "college"));
      setDegree(extractMetadataString(metadata, "degree"));
      setBranch(extractMetadataString(metadata, "branch"));
      setYear(extractMetadataString(metadata, "graduation_year"));
      setReminders(extractReminders(metadata));
    },
    []
  );

  // Load authenticated Supabase user profile & preferences
  useEffect(() => {
    let active = true;

    async function loadUserProfile() {
      try {
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (!active) return;

        if (!error && user) {
          applyUserToState(user);
        }
      } finally {
        if (active) {
          setProfileLoading(false);
        }
      }
    }

    loadUserProfile();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active || !session?.user) return;
      applyUserToState(session.user);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [applyUserToState]);

  // Check real FastAPI health status
  useEffect(() => {
    if (!API_CONFIG.isBackendConfigured) return;

    let active = true;

    async function checkHealth() {
      try {
        await healthService.check();
        if (active) setBackendStatus("online");
      } catch {
        if (active) setBackendStatus("unreachable");
      }
    }

    checkHealth();

    return () => {
      active = false;
    };
  }, []);

  const refreshCalendarStatus = useCallback(
    async (showErrorToast = false) => {
      try {
        const status = await calendarService.getStatus();
        setCalendarStatus(status);
        setCalendarError(null);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Unable to retrieve Google Calendar status.";
        setCalendarError(message);
        if (showErrorToast) {
          toast({
            title: "Could not load Google Calendar status",
            description: message,
            tone: "error",
          });
        }
      } finally {
        setCalendarLoading(false);
      }
    },
    [toast]
  );

  // Load Google Calendar status & handle OAuth callback query parameters
  useEffect(() => {
    let active = true;

    const params = new URLSearchParams(window.location.search);
    const callbackResult = params.get("calendar");

    if (
      !handledCallbackRef.current &&
      (callbackResult === "connected" || callbackResult === "error")
    ) {
      handledCallbackRef.current = true;

      if (callbackResult === "connected") {
        toast({
          title: "Google Calendar connected",
          description: "Your Google account is now linked to KARMAKHETRA.",
          tone: "success",
        });
      } else {
        toast({
          title: "Google Calendar connection failed",
          description:
            "Unable to complete Google Calendar authorization. Please try again.",
          tone: "error",
        });
      }

      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete("calendar");
      window.history.replaceState(
        {},
        "",
        `${cleanUrl.pathname}${cleanUrl.search}${cleanUrl.hash}`
      );
    }

    async function loadStatus() {
      try {
        const status = await calendarService.getStatus();
        if (!active) return;
        setCalendarStatus(status);
        setCalendarError(null);
      } catch (error) {
        if (!active) return;
        const message =
          error instanceof Error
            ? error.message
            : "Unable to retrieve Google Calendar status.";
        setCalendarError(message);
      } finally {
        if (active) {
          setCalendarLoading(false);
        }
      }
    }

    loadStatus();

    return () => {
      active = false;
    };
  }, [toast]);

  async function handleConnectCalendar() {
    setConnectingCalendar(true);

    try {
      const { authorization_url } = await calendarService.getConnectUrl();

      if (!authorization_url) {
        throw new Error("Authorization URL was not returned by the server.");
      }

      window.location.assign(authorization_url);
    } catch (error) {
      setConnectingCalendar(false);
      toast({
        title: "Connection failed",
        description:
          error instanceof Error
            ? error.message
            : "Unable to start Google Calendar connection. Please try again.",
        tone: "error",
      });
    }
  }

  async function handleDisconnectCalendar() {
    setDisconnectingCalendar(true);

    try {
      await calendarService.disconnect();
      setCalendarStatus(DISCONNECTED_STATUS);
      setCalendarError(null);
      toast({
        title: "Google Calendar disconnected",
        description: "Your Google Calendar link has been removed.",
        tone: "success",
      });
    } catch (error) {
      toast({
        title: "Disconnect failed",
        description:
          error instanceof Error
            ? error.message
            : "Unable to disconnect Google Calendar. Please try again.",
        tone: "error",
      });
    } finally {
      setDisconnectingCalendar(false);
    }
  }

  const handleRetryCalendarStatus = () => {
    setCalendarLoading(true);
    setCalendarError(null);
    void refreshCalendarStatus(true);
  };

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      const { data, error } = await supabase.auth.updateUser({
        data: {
          full_name: name.trim(),
          college: college.trim(),
          degree: degree.trim(),
          branch: branch.trim(),
          graduation_year: year.trim(),
          reminder_preferences: reminders,
        },
      });

      if (error) {
        toast({
          title: "Could not save settings",
          description: error.message,
          tone: "error",
        });
        return;
      }

      if (data.user) {
        applyUserToState(data.user);
      }

      // Sync existing Google Calendar events only when connected
      if (calendarStatus.connected) {
        try {
          const syncResult = await calendarService.sync();
          if (syncResult.status === "partial") {
            toast({
              title: "Settings saved",
              description:
                "Profile and preferences saved. Some Calendar events could not be updated.",
              tone: "warning",
            });
            return;
          }
          toast({
            title: "Settings saved",
            description:
              "Profile, reminder preferences, and Google Calendar events have been updated.",
            tone: "success",
          });
          return;
        } catch {
          toast({
            title: "Settings saved",
            description:
              "Profile and preferences saved in Supabase, but Calendar sync could not complete right now.",
            tone: "warning",
          });
          return;
        }
      }

      toast({
        title: "Settings saved",
        description:
          "Your profile and reminder preferences have been saved to your account.",
        tone: "success",
      });
    } catch {
      toast({
        title: "Something went wrong",
        description: "Unable to save settings right now. Please try again.",
        tone: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        toast({
          title: "Sign out unsuccessful",
          description: error.message,
          tone: "error",
        });
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch {
      toast({
        title: "Something went wrong",
        description: "Unable to sign out. Please try again.",
        tone: "error",
      });
    } finally {
      setSigningOut(false);
    }
  }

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
          Manage your profile, Google Calendar reminder preferences, connected
          integrations, and account security.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <form onSubmit={handleSave} className="space-y-5">
            {/* Student Profile */}
            <Card className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2.5 border-b border-olive-border/75 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <User className="h-4.5 w-4.5 text-sage-dark" aria-hidden="true" />
                  <h2 className="text-base font-semibold text-forest">
                    Student Profile
                  </h2>
                </div>
                <span className="text-[11px] text-ink-muted">
                  Synced with your account
                </span>
              </div>

              {profileLoading ? (
                <div className="mt-5 flex items-center gap-2.5 text-sm text-ink-muted">
                  <Loader2 className="h-4 w-4 animate-spin text-forest" aria-hidden="true" />
                  <span>Loading your profile...</span>
                </div>
              ) : (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="settings-full-name"
                      className="mb-1 block text-xs font-medium text-forest"
                    >
                      Full Name
                    </label>
                    <input
                      id="settings-full-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="settings-email"
                      className="mb-1 block text-xs font-medium text-forest"
                    >
                      Account Email
                    </label>
                    <input
                      id="settings-email"
                      type="email"
                      value={email}
                      readOnly
                      disabled
                      className="w-full cursor-not-allowed rounded-xl border border-olive-border/80 bg-ivory-deep/65 px-3.5 py-2 text-sm text-ink-muted"
                    />
                    <p className="mt-1 text-[11px] text-ink-subtle">
                      Managed by your Supabase sign-in account.
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="settings-college"
                      className="mb-1 block text-xs font-medium text-forest"
                    >
                      College / University
                    </label>
                    <input
                      id="settings-college"
                      type="text"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      placeholder="Enter your college or university"
                      className="w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="settings-degree"
                      className="mb-1 block text-xs font-medium text-forest"
                    >
                      Degree Programme
                    </label>
                    <input
                      id="settings-degree"
                      type="text"
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      placeholder="e.g. B.Tech, B.Sc, MBA"
                      className="w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="settings-branch"
                      className="mb-1 block text-xs font-medium text-forest"
                    >
                      Academic Branch
                    </label>
                    <input
                      id="settings-branch"
                      type="text"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      placeholder="e.g. Computer Science"
                      className="w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="settings-year"
                      className="mb-1 block text-xs font-medium text-forest"
                    >
                      Graduation Year
                    </label>
                    <input
                      id="settings-year"
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      placeholder="e.g. 2027"
                      className="w-full rounded-xl border border-olive-border bg-ivory-soft px-3.5 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-eucalyptus"
                    />
                  </div>
                </div>
              )}
            </Card>

            {/* Reminder Preferences */}
            <Card className="p-5 sm:p-6">
              <h2 className="text-base font-semibold text-forest">
                Reminder Preferences
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Choose which application dates sync to your connected Google
                Calendar. Application Tracker works normally even when Google
                Calendar is disconnected.
              </p>

              <div className="mt-4 space-y-3">
                {REMINDER_ITEMS.map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-olive-border/80 bg-ivory-soft px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-forest">
                        {item.title}
                      </p>
                      <p className="text-xs text-ink-muted">{item.desc}</p>
                    </div>

                    <input
                      type="checkbox"
                      checked={reminders[item.key]}
                      disabled={profileLoading}
                      onChange={(e) =>
                        setReminders((prev) => ({
                          ...prev,
                          [item.key]: e.target.checked,
                        }))
                      }
                      className="h-4.5 w-4.5 shrink-0 cursor-pointer accent-[#263C32] disabled:opacity-50"
                    />
                  </label>
                ))}

                {/* Honest unimplemented future feature */}
                <div className="flex items-center justify-between gap-4 rounded-2xl border border-dashed border-olive-border bg-ivory-deep/40 px-4 py-3 opacity-80">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-ink">
                        Weekly Skill Planner Digest
                      </p>
                      <span className="rounded-full border border-[#E0D3BC] bg-bronze-soft px-2 py-0.5 text-[10px] font-medium text-bronze-dark">
                        Planned
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Not yet available. Email and push notifications are
                      planned for a future update.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={false}
                    disabled
                    aria-label="Weekly Skill Planner Digest (not yet available)"
                    className="h-4.5 w-4.5 shrink-0 cursor-not-allowed accent-[#263C32] opacity-40"
                  />
                </div>
              </div>

              <div className="mt-5 flex justify-end">
                <Button
                  type="submit"
                  loading={saving}
                  disabled={profileLoading}
                >
                  <Save className="h-4 w-4" />
                  Save Preferences
                </Button>
              </div>
            </Card>
          </form>

          {/* Google Calendar Integration */}
          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-olive-border/75 pb-3.5">
              <div className="flex items-center gap-2.5">
                <Calendar
                  className="h-4.5 w-4.5 text-sage-dark"
                  aria-hidden="true"
                />
                <h2 className="text-base font-semibold text-forest">
                  Google Calendar
                </h2>
              </div>

              {!calendarLoading && !calendarError && (
                <span
                  className={
                    calendarStatus.connected
                      ? "inline-flex items-center gap-1.5 rounded-full border border-[#C4DACB] bg-status-found-bg px-2.5 py-0.5 text-[11px] font-medium text-status-found"
                      : "inline-flex items-center gap-1.5 rounded-full border border-olive-border bg-ivory-deep px-2.5 py-0.5 text-[11px] font-medium text-ink-muted"
                  }
                >
                  <span
                    className={
                      calendarStatus.connected
                        ? "h-1.5 w-1.5 rounded-full bg-status-found"
                        : "h-1.5 w-1.5 rounded-full bg-ink-subtle"
                    }
                    aria-hidden="true"
                  />
                  {calendarStatus.connected ? "Connected" : "Not connected"}
                </span>
              )}
            </div>

            {calendarLoading ? (
              <div className="mt-5 flex items-center gap-2.5 text-sm text-ink-muted">
                <Loader2
                  className="h-4 w-4 animate-spin text-forest"
                  aria-hidden="true"
                />
                <span>Checking Google Calendar connection status...</span>
              </div>
            ) : calendarError ? (
              <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-[#E4C7C1] bg-status-missing-bg/65 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-status-missing">
                    Unable to check connection status
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {calendarError}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRetryCalendarStatus}
                  className="shrink-0"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry
                </Button>
              </div>
            ) : calendarStatus.connected ? (
              <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-forest">
                    Connected to{" "}
                    <span className="break-all font-semibold">
                      {calendarStatus.google_email || "your Google account"}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {calendarStatus.connected_at
                      ? `Linked on ${formatReadableDate(calendarStatus.connected_at.slice(0, 10))}.`
                      : "Your Google Calendar account is linked to KARMAKHETRA."}
                  </p>
                </div>

                <Button
                  type="button"
                  variant="danger"
                  size="md"
                  loading={disconnectingCalendar}
                  onClick={handleDisconnectCalendar}
                  className="shrink-0"
                >
                  <Unlink className="h-4 w-4" />
                  Disconnect
                </Button>
              </div>
            ) : (
              <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-md text-sm leading-relaxed text-ink-muted">
                  Connect your Google Calendar account to sync application
                  deadlines, interviews, and follow-up dates automatically.
                </p>

                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  loading={connectingCalendar}
                  onClick={handleConnectCalendar}
                  className="shrink-0"
                >
                  <Calendar className="h-4 w-4" />
                  Connect Google Calendar
                </Button>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-4">
          {/* Accurate Backend Integration Status */}
          <Card tone="olive" className="h-fit space-y-4 p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-ivory">
                <Server className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-forest">
                  System Status
                </h2>
                <p className="text-[11px] text-ink-muted">
                  FastAPI · Supabase Auth &amp; PostgreSQL
                </p>
              </div>
            </div>

            <div className="space-y-2 rounded-2xl border border-olive-border bg-surface p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Authentication</span>
                <span className="inline-flex items-center gap-1 font-medium text-status-found">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Supabase Active
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Backend API</span>
                {backendStatus === "checking" ? (
                  <span className="inline-flex items-center gap-1 text-ink-muted">
                    <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                    Checking
                  </span>
                ) : backendStatus === "online" ? (
                  <span className="inline-flex items-center gap-1 font-medium text-status-found">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Online
                  </span>
                ) : backendStatus === "unreachable" ? (
                  <span className="inline-flex items-center gap-1 font-medium text-status-missing">
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Unreachable
                  </span>
                ) : (
                  <span className="font-medium text-bronze-dark">
                    Not configured
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Google Calendar</span>
                <span className="font-medium text-forest">
                  {calendarLoading
                    ? "Checking"
                    : calendarError
                      ? "Unavailable"
                      : calendarStatus.connected
                        ? "Connected"
                        : "Not connected"}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-forest">
              <p className="font-semibold">Integrated API Services</p>
              {[
                { label: "Resume Matcher", path: "/api/v1/resume" },
                { label: "Mock Interview", path: "/api/v1/mock-interview" },
                { label: "Skill Planner", path: "/api/v1/skill-planner" },
                { label: "Application Tracker", path: "/api/v1/applications" },
                { label: "Google Calendar", path: "/api/v1/calendar" },
              ].map((service) => (
                <div
                  key={service.path}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 text-sage-dark"
                      aria-hidden="true"
                    />
                    {service.label}
                  </span>
                  <code className="font-mono text-[10px] text-ink-muted">
                    {service.path}
                  </code>
                </div>
              ))}
            </div>

            <p className="border-t border-olive-border/75 pt-3 text-[11px] leading-relaxed text-ink-muted">
              Email alerts, push notifications, and weekly skill digests are not
              yet active.
            </p>
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-forest">
              Account Security
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Sign out securely from your KARMAKHETRA account on this device.
            </p>

            <Button
              type="button"
              variant="outline"
              className="mt-4 w-full"
              loading={signingOut}
              onClick={handleSignOut}
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
