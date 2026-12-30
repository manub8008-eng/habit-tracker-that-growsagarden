"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { BookOpen, Dumbbell, Droplets, Heart, Leaf, Moon, Sun, X } from "lucide-react";
import type { DashboardHabit, HabitDTO, StreakDTO } from "@/types";
import { useToast } from "@/components/ToastProvider";

interface HabitModalProps {
  open: boolean;
  habit?: DashboardHabit;
  onClose: () => void;
  onSaved: (habit: HabitDTO, streak: StreakDTO | null) => void;
}

const iconOptions = [
  { value: "leaf", label: "Leaf", Icon: Leaf },
  { value: "water", label: "Water", Icon: Droplets },
  { value: "exercise", label: "Exercise", Icon: Dumbbell },
  { value: "book", label: "Reading", Icon: BookOpen },
  { value: "heart", label: "Health", Icon: Heart },
  { value: "sun", label: "Morning", Icon: Sun },
  { value: "moon", label: "Evening", Icon: Moon },
];

export default function HabitModal({ open, habit, onClose, onSaved }: HabitModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState(habit?.habit.title ?? "");
  const [description, setDescription] = useState(habit?.habit.description ?? "");
  const [category, setCategory] = useState(habit?.habit.category ?? "");
  const [color, setColor] = useState(habit?.habit.color ?? "#047857");
  const [icon, setIcon] = useState(habit?.habit.icon ?? "leaf");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState("");
  const [loading, setLoading] = useState(false);
  const { notify } = useToast();

  useEffect(() => {
    if (!open) return;

    const dialog = dialogRef.current;
    const focusable = dialog?.querySelector<HTMLElement>("input, select, textarea, button:not([disabled])");
    focusable?.focus();

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialog) return;
      const elements = Array.from(dialog.querySelectorAll<HTMLElement>("input, select, textarea, button:not([disabled])"));
      if (elements.length === 0) return;

      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBanner("");

    const nextErrors: Record<string, string> = {};
    if (!title.trim()) nextErrors.title = "Title is required.";
    else if (title.trim().length > 120) nextErrors.title = "Title must be 120 characters or fewer.";
    if (!category.trim()) nextErrors.category = "Category is required.";
    if (!/^#[0-9A-Fa-f]{6}$/.test(color)) nextErrors.color = "Choose a valid color.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      const isEditing = Boolean(habit);
      const response = await fetch(isEditing ? `/api/habits/${habit?.habit.id}` : "/api/habits", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), ...(description.trim() ? { description: description.trim() } : {}), category: category.trim(), color, icon }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message = data.error || "Unable to save this habit. Please try again.";
        setBanner(message);
        notify(message, "error");
        return;
      }

      const saved = data.habit as HabitDTO & { streak?: StreakDTO };
      onSaved(saved, saved.streak ?? habit?.streak ?? null);
      onClose();
    } catch {
      const message = "Unable to reach the server. Please try again.";
      setBanner(message);
      notify(message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-stone-950/35 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="habit-modal-title" className="max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-lg border border-stone-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
          <h2 id="habit-modal-title" className="text-lg font-semibold text-stone-950">{habit ? "Edit habit" : "Create a habit"}</h2>
          <button type="button" onClick={onClose} aria-label="Close habit dialog" className="grid size-11 place-items-center rounded-md text-stone-600 outline-none hover:bg-stone-100 hover:text-stone-900 focus-visible:ring-2 focus-visible:ring-emerald-600"><X size={18} aria-hidden="true" /></button>
        </div>

        {banner && <div role="alert" className="mx-5 mt-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-3 text-sm text-rose-700">{banner}</div>}

        <form onSubmit={submit} noValidate className="space-y-4 p-5">
          <div>
            <label htmlFor="habit-title" className="mb-1.5 block text-sm font-medium text-stone-700">Title</label>
            <input id="habit-title" value={title} onChange={(event) => setTitle(event.target.value)} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? "habit-title-error" : undefined} maxLength={120} className="h-11 w-full rounded-md border border-stone-200 px-3 text-sm outline-none focus:border-emerald-600 focus:ring-3 focus:ring-emerald-100" />
            {errors.title && <p id="habit-title-error" className="mt-1 text-sm text-rose-600">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="habit-description" className="mb-1.5 block text-sm font-medium text-stone-700">Description <span className="font-normal text-stone-400">(optional)</span></label>
            <textarea id="habit-description" value={description} onChange={(event) => setDescription(event.target.value)} rows={3} className="w-full resize-none rounded-md border border-stone-200 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-3 focus:ring-emerald-100" />
          </div>

          <div>
            <label htmlFor="habit-category" className="mb-1.5 block text-sm font-medium text-stone-700">Category</label>
            <input id="habit-category" value={category} onChange={(event) => setCategory(event.target.value)} aria-invalid={Boolean(errors.category)} aria-describedby={errors.category ? "habit-category-error" : undefined} className="h-11 w-full rounded-md border border-stone-200 px-3 text-sm outline-none focus:border-emerald-600 focus:ring-3 focus:ring-emerald-100" placeholder="Health, Learning, Fitness..." />
            {errors.category && <p id="habit-category-error" className="mt-1 text-sm text-rose-600">{errors.category}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="habit-color" className="mb-1.5 block text-sm font-medium text-stone-700">Accent color</label>
              <input id="habit-color" type="color" value={color} onChange={(event) => setColor(event.target.value)} className="h-11 w-full cursor-pointer rounded-md border border-stone-200 bg-white p-1" />
              {errors.color && <p className="mt-1 text-sm text-rose-600">{errors.color}</p>}
            </div>

            <fieldset>
              <legend className="mb-1.5 text-sm font-medium text-stone-700">Icon</legend>
              <div className="grid grid-cols-7 gap-1">
                {iconOptions.map(({ value, label, Icon }) => (
                  <button key={value} type="button" onClick={() => setIcon(value)} aria-label={label} aria-pressed={icon === value} className={`grid size-9 place-items-center rounded-md border outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${icon === value ? "border-emerald-600 bg-emerald-50 text-emerald-700" : "border-stone-200 text-stone-500 hover:bg-stone-50"}`}><Icon size={16} aria-hidden="true" /></button>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="flex justify-end gap-2 border-t border-stone-100 pt-4">
            <button type="button" onClick={onClose} className="min-h-11 rounded-md border border-stone-200 px-4 text-sm font-semibold text-stone-700 outline-none hover:bg-stone-50 focus-visible:ring-2 focus-visible:ring-emerald-600">Cancel</button>
            <button type="submit" disabled={loading} className="flex min-h-11 min-w-28 items-center justify-center gap-2 rounded-md bg-emerald-700 px-4 text-sm font-semibold text-white outline-none hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70">
              {loading && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />}{loading ? "Saving..." : habit ? "Save changes" : "Create habit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
