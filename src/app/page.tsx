"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Leaf, Sprout } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;

    fetch("/api/auth/me", { cache: "no-store" })
      .then((response) => {
        if (!active) return;
        if (response.ok) {
          router.replace("/dashboard");
        } else {
          setChecking(false);
        }
      })
      .catch(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  if (checking) {
    return (
      <div className="grid min-h-[calc(100vh-4rem)] place-items-center" role="status" aria-live="polite">
        <span className="size-7 animate-spin rounded-full border-2 border-emerald-200 border-t-emerald-700" aria-label="Checking account" />
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 items-center overflow-hidden px-4 py-16 sm:px-6">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_75%_30%,_rgba(167,243,208,.58),_transparent_25%),radial-gradient(circle_at_15%_85%,_rgba(214,211,209,.55),_transparent_26%)]" />
      <main className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-sm font-medium text-emerald-800 shadow-sm"><Sprout size={16} aria-hidden="true" />Small habits, real growth</div>
          <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight text-stone-950 sm:text-6xl">Turn daily habits into a thriving garden.</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-stone-600">Build a routine one day at a time. Every check-in helps your garden grow, with progress you can see and streaks worth keeping.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className="flex h-12 items-center justify-center rounded-md bg-emerald-700 px-6 text-sm font-semibold text-white transition hover:bg-emerald-800">Start growing</Link>
            <Link href="/login" className="flex h-12 items-center justify-center rounded-md border border-stone-300 bg-white px-6 text-sm font-semibold text-stone-800 transition hover:border-emerald-300 hover:bg-emerald-50">Log in</Link>
          </div>
        </div>

        <div className="rounded-lg border border-emerald-100 bg-white p-5 shadow-xl shadow-emerald-950/5 sm:p-8">
          <div className="flex items-center justify-between border-b border-stone-100 pb-5"><div><p className="text-sm text-stone-500">Today&apos;s growth</p><p className="mt-1 text-2xl font-semibold text-stone-950">Three habits blooming</p></div><span className="grid size-12 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Leaf size={24} aria-hidden="true" /></span></div>
          <div className="mt-5 space-y-3">{["Morning walk", "Read for 20 minutes", "Drink enough water"].map((habit, index) => <div key={habit} className="flex items-center gap-3 rounded-md border border-stone-100 px-3 py-3"><span className="grid size-8 place-items-center rounded-full bg-emerald-700 text-white"><CheckCircle2 size={16} aria-hidden="true" /></span><span className="flex-1 text-sm font-medium text-stone-800">{habit}</span><span className="text-xs font-semibold text-emerald-700">{index + 4} days</span></div>)}</div>
        </div>
      </main>
    </div>
  );
}
