"use client";

import { Leaf, Plus, Sprout } from "lucide-react";
import type { DashboardHabit } from "@/types";
import HabitCard from "./HabitCard";

interface HabitListProps {
  habits: DashboardHabit[];
  onToggle: (habitId: string) => void;
  onEdit: (habitId: string) => void;
  onArchive: (habitId: string) => void;
  onDelete: (habitId: string) => void;
  onCreate: () => void;
}

export default function HabitList({ habits, onToggle, onEdit, onArchive, onDelete, onCreate }: HabitListProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm lg:col-span-7" aria-labelledby="habits-heading">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="habits-heading" className="flex items-center gap-2 font-semibold text-stone-900"><Leaf size={18} className="text-emerald-700" aria-hidden="true" />Today&apos;s Habits</h2>
        <span className="text-sm text-stone-500">{habits.length} total</span>
      </div>

      {habits.length === 0 ? (
        <div className="grid min-h-72 place-items-center rounded-lg border border-dashed border-emerald-200 bg-emerald-50/40 text-center">
          <div className="max-w-sm px-6">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Sprout size={28} aria-hidden="true" /></span>
            <h3 className="mt-4 text-lg font-semibold text-stone-950">Welcome to your empty garden</h3>
            <p className="mt-2 text-sm leading-6 text-stone-500">Plant your first habit and give it a little care each day.</p>
            <button type="button" onClick={onCreate} className="mt-5 inline-flex h-10 items-center gap-2 rounded-md bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800"><Plus size={17} aria-hidden="true" />Create my first habit</button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {habits.map((item) => (
            <HabitCard key={item.habit.id} item={item} onToggle={onToggle} onEdit={onEdit} onArchive={onArchive} onDelete={onDelete} />
          ))}
        </div>
      )}
    </section>
  );
}
