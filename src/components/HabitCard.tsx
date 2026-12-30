"use client";

import { Archive, BookOpen, Check, Dumbbell, Droplets, Flame, Heart, Leaf, Moon, Pencil, Sun, Trash2 } from "lucide-react";
import type { DashboardHabit } from "@/types";

interface HabitCardProps {
  item: DashboardHabit;
  onToggle: (habitId: string) => void;
  onEdit: (habitId: string) => void;
  onArchive: (habitId: string) => void;
  onDelete: (habitId: string) => void;
}

export default function HabitCard({
  item,
  onToggle,
  onEdit,
  onArchive,
  onDelete,
}: HabitCardProps) {
  const { habit, completedToday, streak } = item;
  const iconMap = {
    leaf: Leaf,
    water: Droplets,
    exercise: Dumbbell,
    book: BookOpen,
    heart: Heart,
    sun: Sun,
    moon: Moon,
  };
  const HabitIcon = iconMap[habit.icon as keyof typeof iconMap] ?? Leaf;

  function confirmDelete() {
    if (window.confirm(`Delete "${habit.title}"? This cannot be undone.`)) {
      onDelete(habit.id);
    }
  }

  return (
    <article
      className="flex items-start gap-3 rounded-lg border border-stone-200 bg-white p-3 shadow-sm transition hover:border-emerald-200 sm:items-center"
      style={{ borderLeftColor: habit.color, borderLeftWidth: "4px" }}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={completedToday}
        aria-label={`${completedToday ? "Mark incomplete" : "Complete"}: ${habit.title}`}
        onClick={() => onToggle(habit.id)}
        className={`grid size-11 shrink-0 place-items-center rounded-full border-2 outline-none transition focus-visible:ring-4 focus-visible:ring-emerald-100 ${
          completedToday
            ? "border-emerald-700 bg-emerald-700 text-white"
            : "border-stone-300 bg-white text-transparent hover:border-emerald-500"
        }`}
      >
        <Check size={20} aria-hidden="true" />
      </button>

      <span className="grid size-9 shrink-0 place-items-center rounded-md" style={{ backgroundColor: `${habit.color}18`, color: habit.color }} aria-label={`${habit.icon} habit icon`}>
        <HabitIcon size={18} aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-stone-900">{habit.title}</h3>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-900">
            {habit.category}
          </span>
        </div>
        {habit.description && <p className="mt-1 line-clamp-2 text-sm text-stone-500">{habit.description}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-medium text-stone-500">
          <span className="inline-flex items-center gap-1"><Flame size={14} className="text-orange-500" aria-hidden="true" />Current: {streak?.currentStreak ?? 0}</span>
          <span>Longest: {streak?.longestStreak ?? 0}</span>
        </div>
      </div>

      <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
        <button type="button" onClick={() => onEdit(habit.id)} aria-label={`Edit ${habit.title}`} className="grid size-11 place-items-center rounded-md text-stone-600 outline-none transition hover:bg-stone-100 hover:text-stone-900 focus-visible:ring-2 focus-visible:ring-emerald-500"><Pencil size={16} aria-hidden="true" /></button>
        <button type="button" onClick={() => onArchive(habit.id)} aria-label={`Archive ${habit.title}`} className="grid size-11 place-items-center rounded-md text-stone-600 outline-none transition hover:bg-amber-50 hover:text-amber-700 focus-visible:ring-2 focus-visible:ring-amber-500"><Archive size={16} aria-hidden="true" /></button>
        <button type="button" onClick={confirmDelete} aria-label={`Delete ${habit.title}`} className="grid size-11 place-items-center rounded-md text-stone-600 outline-none transition hover:bg-rose-50 hover:text-rose-700 focus-visible:ring-2 focus-visible:ring-rose-500"><Trash2 size={16} aria-hidden="true" /></button>
      </div>
    </article>
  );
}
