"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BriefcaseBusiness,
  Calendar,
  FileSearch2,
  GraduationCap,
  Loader2,
  MessageSquareQuote,
  RefreshCw,
} from "lucide-react";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import {
  calendarService,
  type GoogleCalendarStatus,
} from "@/services/api";
import { supabase } from "@/lib/supabase";

const EASE = [0.22, 1, 0.36, 1] as const;

const DISCONNECTED_STATUS: GoogleCalendarStatus = {
  connected: false,
  google_email: null,
  connected_at: null,
};

const CAPABILITIES = [
  {
    name: "Resume Matcher",
    description: "Understand your resume's alignment with a job.",
    icon: FileSearch2,
  },
  {
    name: "Mock Interview",
    description: "Practise role-specific interview questions.",
    icon: MessageSquareQuote,
  },
  {
    name: "Smart Skill Planner",
    description: "Identify skill gaps and build a learning plan.",
    icon: GraduationCap,
  },
  {
    name: "Application Tracker",
    description: "Organise applications and track progress.",
    icon: BriefcaseBusiness,
  },
];

function extractUserName(user: {
  user_metadata?: Record<string, unknown>;
  email?: string;
} | null): string | null {
  if (!user) return null;
  const fullName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";
  if (fullName) return fullName;
  const emailPrefix = user.email?.split("@")[0]?.trim();
  return emailPrefix || null;
}

export function OverviewClient() {
  const { toast } = useToast();
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [nameResolved, setNameResolved] = useState(false);

  const [calendarStatus, setCalendarStatus] =
    useState<GoogleCalendarStatus>(DISCONNECTED_STATUS);
  const [calendarLoading, setCalendarLoading] = useState(true);
  const [calendarError, setCalendarError] = useState<string | null>(null);
  const [connectingCalendar, setConnectingCalendar] = useState(false);

  const refreshCalendarStatus = useCallback(async () => {
    try {
      const status = await calendarService.getStatus();
      setCalendarStatus(status);
      setCalendarError(null);
    } catch (error) {
      setCalendarError(
        error instanceof Error
          ? error.message
          : "Unable to retrieve Google Calendar status."
      );
    } finally {
      setCalendarLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadCalendarStatus() {
      try {
        const status = await calendarService.getStatus();
        if (!active) return;
        setCalendarStatus(status);
        setCalendarError(null);
      } catch (error) {
        if (!active) return;
        setCalendarError(
          error instanceof Error
            ? error.message
            : "Unable to retrieve Google Calendar status."
        );
      } finally {
        if (active) {
          setCalendarLoading(false);
        }
      }
    }

    loadCalendarStatus();

    return () => {
      active = false;
    };
  }, []);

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

  const handleRetryCalendarStatus = () => {
    setCalendarLoading(true);
    setCalendarError(null);
    void refreshCalendarStatus();
  };

  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        setDisplayName(extractUserName(session.user));
        setNameResolved(true);
      }
    });

    async function loadUserName() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (mounted && session?.user) {
        setDisplayName(extractUserName(session.user));
        setNameResolved(true);
      }

      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (!mounted) return;

      if (!error && user) {
        setDisplayName(extractUserName(user));
      }
      setNameResolved(true);
    }

    loadUserName();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-9 py-2 sm:space-y-10 sm:py-4">
      {/* 1. Welcome Box — Deep Forest Olive with subtle ambient motion */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: EASE }}
        aria-label="Welcome"
        className="relative overflow-hidden rounded-[1.75rem] border border-forest-soft/55 bg-gradient-to-br from-[#1E3128] via-forest to-[#365445] px-7 py-10 text-ivory shadow-[0_20px_48px_-24px_rgba(38,60,50,0.45)] ring-1 ring-inset ring-ivory/10 sm:px-11 sm:py-12 lg:px-14 lg:py-14"
      >
        {/* Subtle slow-moving ambient light layers */}
        <motion.div
          aria-hidden="true"
          animate={{
            x: [0, 22, -10, 0],
            y: [0, -14, 12, 0],
            opacity: [0.16, 0.24, 0.16],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -top-24 right-[6%] h-72 w-72 rounded-full bg-eucalyptus blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{
            x: [0, -16, 14, 0],
            y: [0, 14, -10, 0],
            opacity: [0.14, 0.22, 0.14],
          }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-bronze blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.06, 0.12, 0.06] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(185,200,181,0.35),transparent_60%)]"
        />

        {/* Subtle top edge sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-eucalyptus/40 to-transparent"
        />

        {/* Understated architectural rings on the right */}
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 280 280"
          fill="none"
          animate={{ opacity: [0.75, 1, 0.75] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -right-10 top-1/2 hidden h-72 w-72 -translate-y-1/2 text-eucalyptus/20 md:block"
        >
          <circle
            cx="140"
            cy="140"
            r="122"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="4 10"
          />
          <circle cx="140" cy="140" r="84" stroke="currentColor" strokeWidth="0.9" />
          <circle cx="140" cy="18" r="3.5" fill="#A58F6A" fillOpacity="0.75" />
          <path
            d="M126 116V164M154 116L132 140L154 164"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>

        <div className="relative z-10 max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: EASE }}
            className="inline-flex items-center gap-2 rounded-full border border-eucalyptus/25 bg-ivory/10 px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.15em] text-eucalyptus backdrop-blur-sm"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-bronze" aria-hidden="true" />
            KARMAKHETRA · YOUR CAREER WORKSPACE
          </motion.p>

          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.18, ease: EASE }}
            style={{ transformOrigin: "left" }}
            className="mt-6 h-px w-14 bg-gradient-to-r from-bronze via-eucalyptus/60 to-transparent"
          />

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22, ease: EASE }}
            className="mt-5 text-3xl font-semibold tracking-[-0.025em] text-ivory sm:text-4xl lg:text-[2.85rem] lg:leading-[1.12]"
          >
            {!nameResolved ? (
              <>
                Welcome back,{" "}
                <span
                  aria-label="Loading user name"
                  className="inline-block h-[0.78em] w-36 rounded-lg bg-ivory/15 align-middle animate-pulse"
                />
              </>
            ) : displayName ? (
              <>
                Welcome back,{" "}
                <span className="font-display italic font-normal text-eucalyptus">
                  {displayName}.
                </span>
              </>
            ) : (
              <>Welcome back.</>
            )}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.32, ease: EASE }}
            className="mt-3.5 text-[15px] font-normal text-ivory/78 sm:text-base"
          >
            Your next opportunity starts here.
          </motion.p>
        </div>
      </motion.section>

      {/* 2. Compact Google Calendar Connection Card */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.34, ease: EASE }}
        aria-label="Google Calendar connection"
      >
        <Card className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-eucalyptus-soft text-forest">
              <Calendar className="h-4.5 w-4.5" aria-hidden="true" />
            </span>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-forest">
                  Google Calendar
                </h2>

                {!calendarLoading && !calendarError && (
                  <span
                    className={
                      calendarStatus.connected
                        ? "inline-flex items-center gap-1.5 rounded-full border border-[#C4DACB] bg-status-found-bg px-2 py-0.5 text-[10px] font-medium text-status-found"
                        : "inline-flex items-center gap-1.5 rounded-full border border-olive-border bg-ivory-deep px-2 py-0.5 text-[10px] font-medium text-ink-muted"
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
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-muted">
                  <Loader2 className="h-3 w-3 animate-spin text-forest" aria-hidden="true" />
                  Checking connection status...
                </p>
              ) : calendarError ? (
                <p className="mt-0.5 text-xs text-status-missing">
                  {calendarError}
                </p>
              ) : calendarStatus.connected ? (
                <p className="mt-0.5 truncate text-xs text-ink-muted">
                  {calendarStatus.google_email || "Linked Google account"}
                </p>
              ) : (
                <p className="mt-0.5 text-xs text-ink-muted">
                  Connect your account to prepare for placement scheduling.
                </p>
              )}
            </div>
          </div>

          <div className="shrink-0">
            {calendarLoading ? null : calendarError ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRetryCalendarStatus}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </Button>
            ) : calendarStatus.connected ? (
              <Link
                href="/dashboard/settings"
                className="inline-flex items-center text-xs font-medium text-sage-dark transition-colors hover:text-forest focus-olive rounded-lg px-2 py-1"
              >
                Manage in Settings →
              </Link>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="sm"
                loading={connectingCalendar}
                onClick={handleConnectCalendar}
                className="w-full sm:w-auto"
              >
                <Calendar className="h-3.5 w-3.5" />
                Connect Google Calendar
              </Button>
            )}
          </div>
        </Card>
      </motion.section>

      {/* 3. Concise Introduction (outside the welcome box) */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.38, ease: EASE }}
        aria-label="About KARMAKHETRA"
        className="px-1 sm:px-2"
      >
        <div className="max-w-2xl space-y-3">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-forest sm:text-2xl">
            Your career journey, organised in one place.
          </h2>
          <p className="text-sm leading-relaxed text-ink-muted sm:text-[15px]">
            KARMAKHETRA helps you prepare for opportunities with greater clarity
            and confidence. Understand how your resume fits a role, practise
            interviews, identify skills to improve, and keep your job
            applications organised — all through one connected workspace.
          </p>
        </div>

        {/* Compact, understated capability rows */}
        <ul className="mt-8 grid gap-x-10 divide-y divide-olive-border/75 border-t border-olive-border/75 sm:grid-cols-2 sm:divide-y-0">
          {CAPABILITIES.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.name}
                className="flex items-start gap-3 py-4 sm:border-b sm:border-olive-border/70"
              >
                <Icon
                  className="mt-0.5 h-4 w-4 shrink-0 text-sage-dark"
                  aria-hidden="true"
                />
                <p className="text-sm leading-snug text-ink-muted">
                  <span className="font-medium text-forest">{item.name}</span>
                  {" — "}
                  {item.description}
                </p>
              </li>
            );
          })}
        </ul>
      </motion.section>
    </div>
  );
}
