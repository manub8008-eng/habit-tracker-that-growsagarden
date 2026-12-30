"use client";

import { useCallback, useEffect, useState } from "react";
import { Award, CalendarDays, Flame, RefreshCw, Sprout } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import AuthGuard from "@/components/auth/AuthGuard";
import { useToast } from "@/components/ToastProvider";
import type { ProgressResponse } from "@/types";

type Range = "7d" | "30d" | "90d";

const categoryColors = ["#047857", "#65a30d", "#d97706", "#0284c7", "#be123c", "#7c3aed"];

function Shimmer({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-stone-200/80 ${className}`} />;
}

function ProgressContent() {
  const [range, setRange] = useState<Range>("30d");
  const [data, setData] = useState<ProgressResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { notify } = useToast();

  const loadProgress = useCallback(async (selectedRange: Range) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/progress?range=${selectedRange}`, { cache: "no-store" });
      if (!response.ok) throw new Error("Unable to load progress");
      setData(await response.json() as ProgressResponse);
    } catch {
      setError("We couldn't load your progress. Please try again.");
      notify("We couldn't load your progress. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    let active = true;

    fetch(`/api/progress?range=${range}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load progress");
        return response.json() as Promise<ProgressResponse>;
      })
      .then((result) => { if (active) setData(result); })
      .catch(() => { if (active) { setError("We couldn't load your progress. Please try again."); notify("We couldn't load your progress. Please try again.", "error"); } })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [range, notify]);

  function selectRange(selectedRange: Range) {
    setRange(selectedRange);
    setLoading(true);
    setError("");
  }

  const total = data?.dailyCompletionCounts.reduce((sum, day) => sum + day.count, 0) ?? 0;
  const longest = data?.bestStreaks.reduce((maximum, streak) => Math.max(maximum, streak.longestStreak), 0) ?? 0;
  const topStreak = data?.bestStreaks[0];
  const categoryData = data?.categoryBreakdown.map((item) => ({ name: item.category, value: item.completions })) ?? [];
  const noCompletions = Boolean(data && total === 0 && data.categoryBreakdown.length === 0);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-sm font-medium text-emerald-700">Consistency</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-stone-950">Progress over time</h1></div>
        <div className="inline-flex self-start rounded-md border border-stone-200 bg-white p-1" aria-label="Progress range">
          {(["7d", "30d", "90d"] as Range[]).map((option) => (
            <button key={option} type="button" onClick={() => selectRange(option)} aria-pressed={range === option} className={`min-h-11 rounded px-3 py-2 text-sm font-medium transition outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${range === option ? "bg-emerald-700 text-white" : "text-stone-700 hover:bg-stone-100"}`}>{option}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6" role="status" aria-live="polite"><span className="sr-only">Loading progress</span><div className="grid gap-4 sm:grid-cols-3"><Shimmer className="h-28" /><Shimmer className="h-28" /><Shimmer className="h-28" /></div><Shimmer className="h-80 w-full" /><div className="grid gap-6 lg:grid-cols-2"><Shimmer className="h-72" /><Shimmer className="h-72" /></div></div>
      ) : error ? (
        <div role="alert" className="flex flex-col gap-4 rounded-lg border border-rose-200 bg-rose-50 p-5 text-rose-800 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold">Progress took a pause</p><p className="mt-1 text-sm text-rose-700">{error}</p></div><button type="button" onClick={() => loadProgress(range)} className="flex h-10 items-center justify-center gap-2 rounded-md border border-rose-200 bg-white px-4 text-sm font-semibold text-rose-700 hover:bg-rose-100"><RefreshCw size={16} aria-hidden="true" />Retry</button></div>
      ) : noCompletions ? (
        <section className="grid min-h-[420px] place-items-center rounded-lg border border-dashed border-emerald-200 bg-emerald-50/40 text-center"><div className="max-w-md px-6"><span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Sprout size={32} aria-hidden="true" /></span><h2 className="mt-5 text-xl font-semibold text-stone-950">Your progress story starts with one check-in</h2><p className="mt-2 text-sm leading-6 text-stone-500">Complete a habit in your dashboard and your charts and streak cards will begin to grow.</p><a href="/dashboard" className="mt-5 inline-flex h-10 items-center rounded-md bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800">Go to dashboard</a></div></section>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <article className="rounded-lg border border-stone-200 bg-white p-5"><CalendarDays size={20} className="text-emerald-700" /><p className="mt-3 text-2xl font-semibold text-stone-950">{total}</p><p className="text-sm text-stone-500">Completed habits</p></article>
            <article className="rounded-lg border border-stone-200 bg-white p-5"><Award size={20} className="text-amber-600" /><p className="mt-3 text-2xl font-semibold text-stone-950">{longest}</p><p className="text-sm text-stone-500">Longest streak</p></article>
            <article className="rounded-lg border border-stone-200 bg-white p-5"><Flame size={20} className="text-orange-500" /><p className="mt-3 truncate text-lg font-semibold text-stone-950">{topStreak?.title ?? "No streak"}</p><p className="text-sm text-stone-500">Top streak habit</p></article>
          </div>

          <section className="mt-6 rounded-lg border border-stone-200 bg-white p-4 sm:p-5" aria-labelledby="daily-chart-heading"><div className="mb-5 flex items-center justify-between"><h2 id="daily-chart-heading" className="font-semibold text-stone-900">Daily completions</h2><span className="text-sm text-stone-500">Last {range.replace("d", " days")}</span></div><div className="h-72 w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={data?.dailyCompletionCounts ?? []} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}><CartesianGrid stroke="#e7e5e4" strokeDasharray="3 3" vertical={false} /><XAxis dataKey="date" tick={{ fill: "#78716c", fontSize: 12 }} tickFormatter={(date) => String(date).slice(5)} minTickGap={24} /><YAxis allowDecimals={false} tick={{ fill: "#78716c", fontSize: 12 }} /><Tooltip cursor={{ fill: "#f5f5f4" }} /><Bar dataKey="count" name="Completions" fill="#047857" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></section>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <section className="rounded-lg border border-stone-200 bg-white p-5" aria-labelledby="category-heading"><h2 id="category-heading" className="font-semibold text-stone-900">Category breakdown</h2>{categoryData.length === 0 ? <p className="mt-6 text-sm text-stone-500">No categories yet.</p> : <div className="mt-4 grid items-center sm:grid-cols-[180px_1fr]"><div className="h-52"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={2}>{categoryData.map((item, index) => <Cell key={item.name} fill={categoryColors[index % categoryColors.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div><div className="space-y-2">{categoryData.map((item, index) => <div key={item.name} className="flex items-center justify-between text-sm"><span className="flex items-center gap-2 text-stone-600"><span className="size-2.5 rounded-full" style={{ backgroundColor: categoryColors[index % categoryColors.length] }} />{item.name}</span><span className="font-semibold text-stone-900">{item.value}</span></div>)}</div></div>}</section>

            <section className="rounded-lg border border-stone-200 bg-white p-5" aria-labelledby="streak-heading"><h2 id="streak-heading" className="font-semibold text-stone-900">Top streak cards</h2><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">{data?.bestStreaks.length ? data.bestStreaks.slice(0, 4).map((streak, index) => <article key={streak.habitId} className="rounded-md border border-stone-200 p-4"><div className="flex items-center justify-between"><span className="grid size-9 place-items-center rounded-full bg-orange-50 text-orange-600"><Flame size={18} aria-hidden="true" /></span><span className="text-xs font-semibold text-stone-400">#{index + 1}</span></div><p className="mt-3 truncate font-semibold text-stone-900">{streak.title}</p><p className="mt-1 text-sm text-stone-500"><span className="font-semibold text-emerald-700">{streak.longestStreak}</span> day longest streak</p></article>) : <p className="text-sm text-stone-500">No streaks yet.</p>}</div></section>
          </div>
        </>
      )}
    </div>
  );
}

export default function ProgressPage() { return <AuthGuard><ProgressContent /></AuthGuard>; }
