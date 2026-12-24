
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { supabase } from "@/lib/supabase";

export function DashboardAuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.replace("/login");
      } else if (mounted) {
        setChecking(false);
      }
    });

    async function checkSession() {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error || !session) {
        router.replace("/login");
        return;
      }

      setChecking(false);
    }

    checkSession();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [router]);

  return (
    <>
      {checking && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex min-h-screen items-center justify-center bg-ivory"
        >
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-forest" />
            <p className="text-sm text-ink-muted">
              Verifying your session...
            </p>
          </div>
        </div>
      )}

      {/* Keep children mounted during SSR/initial check so Next.js 16 Instant
          Navigation validation does not see child route segments dropped. */}
      <div
        aria-hidden={checking || undefined}
        inert={checking || undefined}
        className={
          checking
            ? "pointer-events-none fixed inset-0 select-none overflow-hidden opacity-0"
            : "contents"
        }
      >
        {children}
      </div>
    </>
  );
}
