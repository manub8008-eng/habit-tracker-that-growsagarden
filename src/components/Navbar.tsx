"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, Leaf, LogOut, Sprout } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { notify } = useToast();

  useEffect(() => {
    let active = true;

    fetch("/api/auth/me", { cache: "no-store" })
      .then((response) => {
        if (active) setAuthenticated(response.ok);
      })
      .catch(() => {
        if (active) setAuthenticated(false);
      });

    return () => {
      active = false;
    };
  }, [pathname]);

  async function logout() {
    setLoggingOut(true);
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (!response.ok) {
      setLoggingOut(false);
      notify("Could not log out. Please try again.", "error");
      return;
    }
    notify("Logged out.", "success");
    setAuthenticated(false);
    router.replace("/login");
    router.refresh();
  }

  const authPage = pathname?.startsWith("/login") || pathname?.startsWith("/register");

  if (authPage) return null;

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100/80 bg-[#fbfdf8]/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6" aria-label="Main navigation">
        <Link href={authenticated ? "/dashboard" : "/"} className="flex items-center gap-2 font-semibold text-emerald-950">
          <span className="grid size-9 place-items-center rounded-full bg-emerald-700 text-white">
            <Sprout size={19} aria-hidden="true" />
          </span>
          <span className="hidden sm:inline">Habit Garden</span>
        </Link>

        {authenticated ? (
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/dashboard"
              className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition ${pathname === "/dashboard" ? "bg-emerald-100 text-emerald-900" : "text-stone-600 hover:bg-stone-100"}`}
            >
              <Leaf size={17} aria-hidden="true" />
              <span className="hidden md:inline">Garden</span>
            </Link>
            <Link
              href="/progress"
              className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition ${pathname === "/progress" ? "bg-emerald-100 text-emerald-900" : "text-stone-600 hover:bg-stone-100"}`}
            >
              <BarChart3 size={17} aria-hidden="true" />
              <span className="hidden md:inline">Progress</span>
            </Link>
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="ml-1 flex items-center gap-2 rounded-md border border-stone-200 px-3 py-2 text-sm font-medium text-stone-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loggingOut ? (
                <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
              ) : (
                <LogOut size={17} aria-hidden="true" />
              )}
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/login" className="rounded-md px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100">Log in</Link>
            <Link href="/register" className="rounded-md bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800">Register</Link>
          </div>
        )}
      </nav>
    </header>
  );
}
