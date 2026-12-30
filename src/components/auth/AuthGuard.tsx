"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

export default function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkAuth() {
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        if (!active) return;

        if (!response.ok) {
          router.replace("/login");
          return;
        }

        setAuthorized(true);
      } catch {
        if (active) router.replace("/login");
      }
    }

    checkAuth();
    return () => {
      active = false;
    };
  }, [router]);

  if (!authorized) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6" role="status" aria-live="polite">
        <span className="sr-only">Checking your account</span>
        <div className="mb-8 h-8 w-52 animate-pulse rounded-md bg-emerald-100" />
        <div className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-36 animate-pulse rounded-lg border border-stone-100 bg-white shadow-sm" />
          ))}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
