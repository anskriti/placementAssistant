
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { supabase } from "@/lib/supabase";

export default function AuthCallbackPage() {
  const router = useRouter();
  const processed = useRef(false);
  const [message, setMessage] = useState("Verifying your email address...");

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;

    async function verifyEmail() {
      try {
        const params = new URLSearchParams(window.location.search);
        const code = params.get("code");
        const errorDescription = params.get("error_description");

        if (errorDescription) {
          throw new Error(errorDescription);
        }

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);

          if (error) {
            throw error;
          }
        } else {
          const {
            data: { session },
            error,
          } = await supabase.auth.getSession();

          if (error || !session) {
            throw new Error("Verification link is invalid or has expired.");
          }
        }

        setMessage("Email verified! Redirecting to your dashboard...");

        window.setTimeout(() => {
          router.replace("/dashboard");
        }, 1000);
      } catch (error) {
        const description =
          error instanceof Error
            ? error.message
            : "Unable to verify your email address.";

        setMessage(description);

        window.setTimeout(() => {
          router.replace("/login");
        }, 3000);
      }
    }

    verifyEmail();
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-ivory px-5">
      <div className="w-full max-w-md rounded-3xl border border-olive-border bg-surface p-9 text-center shadow-[var(--shadow-floating)]">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-eucalyptus-soft text-forest">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>

        <h1 className="font-serif text-3xl text-forest">
          Email verification
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-ink-muted">
          {message}
        </p>
      </div>
    </main>
  );
}
