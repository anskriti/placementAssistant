
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  FileSearch2,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Menu,
  MessageSquareQuote,
  Settings,
  X,
} from "lucide-react";

import { BrandMark } from "@/components/common/BrandMark";
import { DemoBadge } from "@/components/common/DemoBadge";
import { CareerAgentWidget } from "@/components/layout/CareerAgentWidget";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
}

const PRIMARY_NAV: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/resume-matcher", label: "Resume Matcher", icon: FileSearch2 },
  { href: "/dashboard/mock-interview", label: "Mock Interview", icon: MessageSquareQuote },
  { href: "/dashboard/skill-planner", label: "Skill Planner", icon: GraduationCap },
  { href: "/dashboard/applications", label: "Application Tracker", icon: BriefcaseBusiness },
];

const SECONDARY_NAV: NavItem[] = [
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
  { href: "/dashboard/help", label: "Help & Support", icon: HelpCircle },
];

const NOTIFICATIONS = [
  {
    id: "n1",
    title: "Northwind Systems Round 1",
    detail: "Scheduled for 26 Dec · Review SQL indexing",
    time: "Upcoming",
  },
  {
    id: "n2",
    title: "Kestrel Health Assessment",
    detail: "SQL cohort case study due 24 Dec",
    time: "Action soon",
  },
  {
    id: "n3",
    title: "Week 1 Skill Milestone",
    detail: "2 of 3 foundational tasks marked complete",
    time: "Progress",
  },
];

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "U";

  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function SidebarNavContent({
  collapsed,
  onNavigate,
  pathname,
  displayName,
  email,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
  pathname: string;
  displayName: string;
  email: string;
}) {
  const isRouteActive = (href: string, exact?: boolean) =>
    exact
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="flex h-full flex-col">
      {/* Main Links */}
      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <div>
          {!collapsed && (
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
              Workspace
            </p>
          )}

          <nav aria-label="Dashboard navigation" className="space-y-1">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.href, item.exact);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-olive",
                    collapsed && "justify-center px-2",
                    active
                      ? "text-ivory"
                      : "text-ink/80 hover:bg-ivory-deep/80 hover:text-forest"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-active-indicator"
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-forest shadow-sm"
                    />
                  )}

                  <Icon
                    className={cn(
                      "relative z-10 h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:scale-105",
                      active ? "text-eucalyptus" : "text-sage-dark"
                    )}
                    aria-hidden="true"
                  />

                  {!collapsed && (
                    <span className="relative z-10 truncate">
                      {item.label}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-olive-border/80 pt-4">
          {!collapsed && (
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
              Account
            </p>
          )}

          <nav aria-label="Account navigation" className="space-y-1">
            {SECONDARY_NAV.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-olive",
                    collapsed && "justify-center px-2",
                    active
                      ? "text-ivory"
                      : "text-ink/80 hover:bg-ivory-deep/80 hover:text-forest"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-active-indicator"
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-forest shadow-sm"
                    />
                  )}

                  <Icon
                    className={cn(
                      "relative z-10 h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:scale-105",
                      active ? "text-eucalyptus" : "text-sage-dark"
                    )}
                    aria-hidden="true"
                  />

                  {!collapsed && (
                    <span className="relative z-10 truncate">
                      {item.label}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Signed-in user profile */}
      <div className="border-t border-olive-border/80 p-3">
        <Link
          href="/dashboard/settings"
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-3 rounded-2xl border border-olive-border/80 bg-ivory-soft p-2.5 transition-colors hover:border-sage hover:bg-eucalyptus-soft/55 focus-olive",
            collapsed && "justify-center p-2"
          )}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest text-xs font-semibold text-ivory">
            {getInitials(displayName)}
          </span>

          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-forest">
                {displayName}
              </p>

              <p className="truncate text-[11px] text-ink-muted">
                {email || "Signed-in account"}
              </p>
            </div>
          )}
        </Link>
      </div>
    </div>
  );
}

function ActivePathnameBridge({
  children,
}: {
  children: (pathname: string) => React.ReactNode;
}) {
  const pathname = usePathname();
  return <>{children(pathname)}</>;
}

function RouteTitle({ pathname }: { pathname: string }) {
  const all = [...PRIMARY_NAV, ...SECONDARY_NAV];

  const matched =
    all.find((i) =>
      i.exact ? pathname === i.href : pathname.startsWith(i.href)
    ) ?? PRIMARY_NAV[0];

  return (
    <span className="truncate text-sm font-semibold text-forest sm:text-base">
      {matched.label}
    </span>
  );
}

export function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const [displayName, setDisplayName] = useState("User");
  const [email, setEmail] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadUserProfile() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (!mounted || error || !user) return;

      const name =
        user.user_metadata?.full_name ||
        user.email?.split("@")[0] ||
        "User";

      setDisplayName(name);
      setEmail(user.email || "");
    }

    loadUserProfile();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      if (session?.user) {
        const user = session.user;

        setDisplayName(
          user.user_metadata?.full_name ||
            user.email?.split("@")[0] ||
            "User"
        );

        setEmail(user.email || "");
      } else {
        setDisplayName("User");
        setEmail("");
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setNotifOpen(false);
      }
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-screen bg-ivory">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-olive-border/85 bg-surface/90 backdrop-blur-md transition-[width] duration-300 ease-out lg:flex",
          collapsed ? "w-[76px]" : "w-[258px]"
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center border-b border-olive-border/80 px-4",
            collapsed ? "justify-center px-2" : "justify-between"
          )}
        >
          <Link href="/" className="focus-olive rounded-xl overflow-hidden">
            {collapsed ? (
              <BrandMark iconOnly size="sm" />
            ) : (
              <BrandMark size="sm" showTagline />
            )}
          </Link>

          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-ivory-deep hover:text-forest focus-olive cursor-pointer"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-olive-border bg-ivory-soft text-ink-muted transition-colors hover:text-forest focus-olive cursor-pointer"
              aria-label="Expand sidebar"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <Suspense
          fallback={
            <div className="flex-1 space-y-2 p-4">
              {[1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className="h-9 rounded-xl skeleton-olive"
                />
              ))}
            </div>
          }
        >
          <ActivePathnameBridge>
            {(pathname) => (
              <SidebarNavContent
                collapsed={collapsed}
                pathname={pathname}
                displayName={displayName}
                email={email}
              />
            )}
          </ActivePathnameBridge>
        </Suspense>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-forest/35 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex h-full w-[272px] max-w-[85vw] flex-col border-r border-olive-border bg-surface shadow-[var(--shadow-floating)]"
            >
              <div className="flex h-16 items-center justify-between border-b border-olive-border/80 px-4">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="focus-olive rounded-xl"
                >
                  <BrandMark size="sm" showTagline />
                </Link>

                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted hover:bg-ivory-deep hover:text-forest"
                  aria-label="Close navigation menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <Suspense fallback={null}>
                <ActivePathnameBridge>
                  {(pathname) => (
                    <SidebarNavContent
                      collapsed={false}
                      pathname={pathname}
                      displayName={displayName}
                      email={email}
                      onNavigate={() => setMobileOpen(false)}
                    />
                  )}
                </ActivePathnameBridge>
              </Suspense>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-olive-border/80 bg-ivory/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-olive-border bg-surface text-forest hover:bg-eucalyptus-soft lg:hidden focus-olive"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>

            <Suspense
              fallback={
                <span className="h-5 w-32 rounded-lg skeleton-olive" />
              }
            >
              <ActivePathnameBridge>
                {(pathname) => <RouteTitle pathname={pathname} />}
              </ActivePathnameBridge>
            </Suspense>
          </div>

          <div className="flex items-center gap-2.5">
            <DemoBadge
              label="Sample data"
              className="hidden sm:inline-flex"
            />

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-olive-border bg-surface text-forest transition-colors hover:border-sage hover:bg-eucalyptus-soft/60 focus-olive cursor-pointer"
                aria-label="Toggle reminders"
                aria-expanded={notifOpen}
              >
                <Bell className="h-4 w-4" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-bronze" />
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-olive-border bg-surface shadow-[var(--shadow-floating)]"
                  >
                    <div className="flex items-center justify-between border-b border-olive-border/75 px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-forest">
                        Sample Reminders
                      </p>

                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs text-ink-muted hover:text-forest"
                      >
                        Close
                      </button>
                    </div>

                    <div className="divide-y divide-olive-border/60">
                      {NOTIFICATIONS.map((n) => (
                        <div
                          key={n.id}
                          className="px-4 py-3 transition-colors hover:bg-ivory-soft"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-forest">
                              {n.title}
                            </p>

                            <span className="text-[10px] font-medium text-bronze-dark">
                              {n.time}
                            </span>
                          </div>

                          <p className="mt-0.5 text-[11px] text-ink-muted">
                            {n.detail}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-olive-border/75 bg-ivory-soft px-4 py-2.5">
                      <Link
                        href="/dashboard/applications"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs font-medium text-forest hover:text-sage-dark"
                      >
                        View all application dates →
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              href="/"
              className="hidden rounded-xl border border-olive-border bg-surface px-3 py-1.5 text-xs font-medium text-forest transition-colors hover:bg-eucalyptus-soft/60 sm:inline-flex"
            >
              Landing Page
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-24 sm:px-6 sm:pt-8 sm:pb-24 lg:px-8">
          {children}
        </main>
      </div>

      <CareerAgentWidget />
    </div>
  );
}
