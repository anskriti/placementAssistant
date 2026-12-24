
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, LockKeyhole, Mail } from "lucide-react";

import { BrandMark } from "@/components/common/BrandMark";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email.trim() || !password) {
      toast({
        title: "Missing information",
        description: "Please enter your email and password.",
        tone: "warning",
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        toast({
          title: "Login unsuccessful",
          description:
            error.message === "Email not confirmed"
              ? "Please verify your email address before logging in."
              : "Invalid email or password. Please try again.",
          tone: "error",
        });
        return;
      }

      toast({
        title: "Welcome back!",
        description: "You have successfully signed in.",
        tone: "success",
      });

      router.replace("/dashboard");
      router.refresh();
    } catch {
      toast({
        title: "Something went wrong",
        description: "Unable to sign in right now. Please try again.",
        tone: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ivory px-5 py-12">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-eucalyptus/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-bronze-soft/25 blur-3xl" />

      <div className="relative w-full max-w-md">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-ink-muted transition-colors hover:text-forest"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <div className="rounded-3xl border border-olive-border bg-surface/95 p-7 shadow-[var(--shadow-floating)] backdrop-blur-sm sm:p-9">
          <div className="mb-8 flex justify-center">
            <BrandMark />
          </div>

          <div className="mb-8 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-bronze-dark">
              Your career journey continues
            </p>

            <h1 className="font-serif text-4xl text-forest">
              Welcome back
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Sign in to access your personalised career workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-forest"
              >
                Email address
              </label>

              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="h-12 w-full rounded-xl border border-olive-border bg-ivory-soft pl-11 pr-4 text-sm text-ink outline-none transition-all placeholder:text-ink-muted/60 focus:border-sage focus:ring-2 focus:ring-eucalyptus/30"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-forest"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />

                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="h-12 w-full rounded-xl border border-olive-border bg-ivory-soft pl-11 pr-4 text-sm text-ink outline-none transition-all placeholder:text-ink-muted/60 focus:border-sage focus:ring-2 focus:ring-eucalyptus/30"
                />
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              loading={loading}
              className="w-full"
            >
              Sign in
              {!loading && <ArrowRight className="h-4 w-4" />}
            </Button>
          </form>

          <div className="mt-7 border-t border-olive-border pt-6 text-center">
            <p className="text-sm text-ink-muted">
              New to KARMAKHETRA?{" "}
              <Link
                href="/signup"
                className="font-semibold text-forest underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-ink-muted">
          YOUR CAREER. YOUR JOURNEY. YOUR FUTURE.
        </p>
      </div>
    </main>
  );
}
