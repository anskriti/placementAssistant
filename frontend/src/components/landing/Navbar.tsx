"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import { BrandMark } from "@/components/common/BrandMark";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/Toast";

const NAV_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "About", href: "#about" },
];

export function Navbar() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Demo workspace ready",
      description:
        "Authentication will connect to Supabase Auth once the FastAPI backend is ready. Redirecting to the dashboard preview.",
      tone: "info",
    });
    setLoginOpen(false);
    router.push("/dashboard");
  };

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-all duration-300",
          scrolled
            ? "border-b border-olive-border/80 bg-ivory/85 backdrop-blur-xl shadow-[0_6px_24px_-16px_rgba(38,60,50,0.18)]"
            : "border-b border-transparent bg-ivory/50 backdrop-blur-md"
        )}
      >
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="focus-olive rounded-xl">
            <BrandMark showTagline />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 rounded-full border border-olive-border/70 bg-surface/65 p-1 backdrop-blur-md md:flex"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-4 py-1.5 text-sm font-medium text-ink/80 transition-colors hover:bg-eucalyptus-soft/80 hover:text-forest focus-olive"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLoginOpen(true)}
              className="text-sm font-medium text-forest"
            >
              Login
            </Button>
            <Link href="/dashboard">
              <Button size="sm" className="group rounded-full px-4.5">
                Get Started
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-olive-border bg-surface/80 text-forest transition-colors hover:bg-eucalyptus-soft md:hidden focus-olive"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-olive-border/80 bg-ivory-soft md:hidden"
            >
              <div className="flex flex-col gap-1 px-4 py-4">
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-eucalyptus-soft/70 hover:text-forest"
                  >
                    {item.label}
                  </a>
                ))}
                <div className="mt-3 flex flex-col gap-2 border-t border-olive-border/80 pt-3">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setMobileOpen(false);
                      setLoginOpen(true);
                    }}
                    className="w-full justify-center"
                  >
                    Login
                  </Button>
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                    <Button className="w-full justify-center">
                      Get Started
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <Modal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        title="Sign in to KARMAKHETRA"
        description="Where ambition meets opportunity · Frontend preview ahead of Supabase & FastAPI integration."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div className="flex flex-col items-center rounded-2xl border border-olive-border/80 bg-ivory-soft px-4 py-4 text-center">
            <BrandMark size="md" showTagline />
            <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-sage-dark">
              Your Career. Your Journey. Your Future.
            </p>
          </div>
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-xs font-medium text-forest"
            >
              College email
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@campus.edu"
              required
              className="w-full rounded-xl border border-olive-border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:border-sage focus:outline-none focus:ring-2 focus:ring-eucalyptus"
            />
          </div>
          <p className="rounded-xl border border-[#E0D3BC] bg-bronze-soft/70 px-3 py-2 text-xs text-bronze-dark">
            Demonstration mode: no password is stored or verified. Continuing opens
            the interactive student dashboard with sample data.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setLoginOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Continue to Dashboard</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
