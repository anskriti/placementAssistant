
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, LockKeyhole, Mail, UserRound } from "lucide-react";

import { BrandMark } from "@/components/common/BrandMark";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { supabase } from "@/lib/supabase";

export default function SignupPage() {
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password.length < 8) {
      toast({
        title: "Password too short",
        description: "Your password must contain at least 8 characters.",
        tone: "warning",
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: "Passwords do not match",
        description: "Please enter the same password in both fields.",
        tone: "warning",
      });
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.trim(),
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        toast({
          title: "Registration unsuccessful",
          description: error.message,
          tone: "error",
        });
        return;
      }

      if (data.session) {
        toast({
          title: "Account created",
          description: "Your account is ready.",
          tone: "success",
        });
        window.location.href = "/dashboard";
        return;
      }

      setEmailSent(true);
    } catch {
      toast({
        title: "Something went wrong",
        description: "Unable to create your account. Please try again.",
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

          {emailSent ? (
            <div className="py-5 text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-eucalyptus-soft text-forest">
                <Mail className="h-7 w-7" />
              </div>

              <h1 className="font-serif text-3xl text-forest">
                Check your inbox
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                We have sent a verification link to{" "}
                <strong className="text-forest">{email}</strong>.
                Please verify your email address to activate your account.
              </p>

              <p className="mt-4 text-xs text-ink-muted">
                If you cannot find the email, check your spam folder.
              </p>

              <Link
                href="/login"
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-forest hover:underline"
              >
                Go to login
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-8 text-center">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-bronze-dark">
                  Start your journey
                </p>

                <h1 className="font-serif text-4xl text-forest">
                  Create your account
                </h1>

                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  Build your future with your own personalised career workspace.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-medium text-forest"
                  >
                    Full name
                  </label>

                  <div className="relative">
                    <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />

                    <input
                      id="name"
                      type="text"
                      autoComplete="name"
                      required
                      maxLength={100}
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Your full name"
                      className="h-12 w-full rounded-xl border border-olive-border bg-ivory-soft pl-11 pr-4 text-sm text-ink outline-none transition-all placeholder:text-ink-muted/60 focus:border-sage focus:ring-2 focus:ring-eucalyptus/30"
                    />
                  </div>
                </div>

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
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="At least 8 characters"
                      className="h-12 w-full rounded-xl border border-olive-border bg-ivory-soft pl-11 pr-4 text-sm text-ink outline-none transition-all placeholder:text-ink-muted/60 focus:border-sage focus:ring-2 focus:ring-eucalyptus/30"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-medium text-forest"
                  >
                    Confirm password
                  </label>

                  <div className="relative">
                    <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />

                    <input
                      id="confirmPassword"
                      type="password"
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      placeholder="Re-enter your password"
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
                  Create account
                  {!loading && <ArrowRight className="h-4 w-4" />}
                </Button>
              </form>

              <div className="mt-7 border-t border-olive-border pt-6 text-center">
                <p className="text-sm text-ink-muted">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="font-semibold text-forest underline-offset-4 hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-ink-muted">
          YOUR CAREER. YOUR JOURNEY. YOUR FUTURE.
        </p>
      </div>
    </main>
  );
}
