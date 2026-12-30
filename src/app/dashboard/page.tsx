"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import AuthGuard from "@/components/auth/AuthGuard";
import HabitList from "@/components/HabitList";
import HabitModal from "@/components/HabitModal";
import GardenCanvas from "@/components/GardenCanvas";
import { useToast } from "@/components/ToastProvider";
import type { DashboardHabit, DashboardResponse, HabitDTO, PlantDTO, StreakDTO, ToggleHabitResponse } from "@/types";

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function Shimmer({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-stone-200/80 ${className}`} />;
}

function DashboardContent() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<DashboardHabit | undefined>();
  const [newlyUnlockedPlant, setNewlyUnlockedPlant] = useState<PlantDTO | null>(null);
  const { notify } = useToast();

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/dashboard?date=${localDateString()}`, { cache: "no-store" });
      if (!response.ok) throw new Error("Unable to load dashboard");
      setData(await response.json() as DashboardResponse);
    } catch {
      setError("We couldn't load your garden. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    fetch(`/api/dashboard?date=${localDateString()}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load dashboard");
        const dashboard = await response.json() as DashboardResponse;
        if (active) setData(dashboard);
      })
      .catch(() => {
        if (active) setError("We couldn't load your garden. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function toggleHabit(habitId: string) {
    if (!data) return;

    const previous = data;
    const target = data.habits.find((item) => item.habit.id === habitId);
    if (!target) return;

    const nextCompleted = !target.completedToday;
    setData((current) => {
      if (!current) return current;
      const habits = current.habits.map((item) => {
        if (item.habit.id !== habitId) return item;
        const oldStreak = item.streak;
        const streak: StreakDTO | null = nextCompleted
          ? {
              habitId,
              userId: item.habit.userId,
              currentStreak: (oldStreak?.currentStreak ?? 0) + 1,
              longestStreak: Math.max(oldStreak?.longestStreak ?? 0, (oldStreak?.currentStreak ?? 0) + 1),
              lastCompletedDate: localDateString(),
            }
          : oldStreak
            ? { ...oldStreak, currentStreak: 0, lastCompletedDate: null }
            : null;
        return { ...item, completedToday: nextCompleted, streak };
      });
      const completedCount = habits.filter((item) => item.completedToday).length;
      return { ...current, habits, completionRate: habits.length === 0 ? 0 : Math.round((completedCount / habits.length) * 100) };
    });

    try {
      const response = await fetch(`/api/habits/${habitId}/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: localDateString() }),
      });
      if (!response.ok) throw new Error("Unable to update habit");

      const result = await response.json() as ToggleHabitResponse;
      setData((current) => {
        if (!current) return current;
        const habits = current.habits.map((item) => {
          if (item.habit.id !== habitId) return item;
          return {
            ...item,
            completedToday: result.completed,
            streak: {
              habitId,
              userId: item.habit.userId,
              currentStreak: result.currentStreak,
              longestStreak: result.longestStreak,
              lastCompletedDate: result.completed ? localDateString() : null,
            },
          };
        });

        let gardenItems = current.gardenItems;
        if (result.gardenUpdate) {
          gardenItems = gardenItems.map((item) => item.plantId === result.gardenUpdate?.plantId
            ? { ...item, growthPoints: result.gardenUpdate.growthPoints, currentStage: result.gardenUpdate.currentStage }
            : item);
        }
        let lockedPlants = current.lockedPlants;
        if (result.newlyUnlockedPlant) {
          const alreadyUnlocked = gardenItems.some((item) => item.plantId === result.newlyUnlockedPlant?.id);
          if (!alreadyUnlocked) {
            const nextPlotIndex = gardenItems.reduce((highest, item) => Math.max(highest, item.plotIndex + 1), 0);
            gardenItems = [...gardenItems, {
              id: `plant-${result.newlyUnlockedPlant.id}`,
              userId: target.habit.userId,
              plantId: result.newlyUnlockedPlant.id,
              growthPoints: 0,
              currentStage: 0,
              plotIndex: nextPlotIndex,
              unlockedAt: new Date().toISOString(),
              plant: result.newlyUnlockedPlant,
            }];
          }
          lockedPlants = lockedPlants.filter((plant) => plant.id !== result.newlyUnlockedPlant?.id);
        }

        const completedCount = habits.filter((item) => item.completedToday).length;
        return { ...current, habits, gardenItems, lockedPlants, completionRate: habits.length === 0 ? 0 : Math.round((completedCount / habits.length) * 100) };
      });

      if (result.newlyUnlockedPlant) {
        setNewlyUnlockedPlant(result.newlyUnlockedPlant);
        notify(`${result.newlyUnlockedPlant.name} was unlocked!`, "success");
      } else {
        notify(result.completed ? "Habit completed." : "Habit marked incomplete.", "success");
      }
    } catch {
      setData(previous);
      notify("Habit update failed. The previous state was restored.", "error");
    }
  }

  async function archiveHabit(habitId: string) {
    try {
      const response = await fetch(`/api/habits/${habitId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isArchived: true }),
      });
      if (!response.ok) throw new Error("Unable to archive habit");
      setData((current) => current ? { ...current, habits: current.habits.filter((item) => item.habit.id !== habitId) } : current);
      notify("Habit archived.", "success");
    } catch {
      notify("Could not archive this habit. Please try again.", "error");
    }
  }

  async function deleteHabit(habitId: string) {
    try {
      const response = await fetch(`/api/habits/${habitId}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Unable to delete habit");
      setData((current) => current ? { ...current, habits: current.habits.filter((item) => item.habit.id !== habitId) } : current);
      notify("Habit deleted.", "success");
    } catch {
      notify("Could not delete this habit. Please try again.", "error");
    }
  }

  function openCreate() {
    setEditingHabit(undefined);
    setModalOpen(true);
  }

  function openEdit(habitId: string) {
    const item = data?.habits.find((entry) => entry.habit.id === habitId);
    if (item) {
      setEditingHabit(item);
      setModalOpen(true);
    }
  }

  function closeModal() {
    setModalOpen(false);
  }

  function onHabitSaved(savedHabit: HabitDTO, streak: StreakDTO | null) {
    setData((current) => {
      if (!current) return current;
      const exists = current.habits.some((item) => item.habit.id === savedHabit.id);
      const next = { habit: savedHabit, completedToday: false, streak };
      return {
        ...current,
        habits: exists
          ? current.habits.map((item) => item.habit.id === savedHabit.id ? { ...item, habit: savedHabit, streak } : item)
          : [...current.habits, next],
      };
    });
    notify(editingHabit ? "Habit updated." : "Habit created.", "success");
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6" role="status" aria-live="polite">
        <span className="sr-only">Loading your dashboard</span>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-lg border border-stone-200 bg-white p-5 lg:col-span-12"><Shimmer className="h-20 w-full" /></section>
          <section className="rounded-lg border border-stone-200 bg-white p-5 lg:col-span-7"><Shimmer className="h-6 w-40" /><div className="mt-5 space-y-3"><Shimmer className="h-16 w-full" /><Shimmer className="h-16 w-full" /><Shimmer className="h-16 w-full" /></div></section>
          <section className="rounded-lg border border-emerald-100 bg-white p-5 lg:col-span-5"><Shimmer className="h-6 w-36" /><Shimmer className="mt-5 h-44 w-full" /></section>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <div role="alert" className="flex flex-col gap-4 rounded-lg border border-rose-200 bg-rose-50 p-5 text-rose-800 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="font-semibold">Your garden needs a moment</p><p className="mt-1 text-sm text-rose-700">{error}</p></div>
          <button type="button" onClick={loadDashboard} className="flex h-10 items-center justify-center gap-2 rounded-md border border-rose-200 bg-white px-4 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"><RefreshCw size={16} aria-hidden="true" />Retry</button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const activeStreaks = data.habits.filter(({ streak }) => streak && streak.currentStreak > 0);
  const longestStreak = activeStreaks.reduce((maximum, item) => Math.max(maximum, item.streak?.currentStreak ?? 0), 0);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-lg border border-emerald-100 bg-white p-5 shadow-sm lg:col-span-12" aria-label="Daily summary">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div><p className="text-sm font-medium text-emerald-700">Today&apos;s garden</p><h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-950 sm:text-3xl">Good to see you. Keep growing.</h1></div>
            <button type="button" onClick={openCreate} className="flex h-11 items-center justify-center gap-2 rounded-md bg-emerald-700 px-5 text-sm font-semibold text-white transition hover:bg-emerald-800"><Plus size={18} aria-hidden="true" />New Habit</button>
          </div>
          <div className="mt-5 grid gap-4 border-t border-stone-100 pt-5 sm:grid-cols-2">
            <div><div className="mb-2 flex items-center justify-between text-sm"><span className="font-medium text-stone-700">Today&apos;s completion</span><span className="font-semibold text-emerald-700">{data.completionRate}%</span></div><div className="h-2.5 overflow-hidden rounded-full bg-stone-100"><div className="h-full rounded-full bg-emerald-600 transition-[width]" style={{ width: `${Math.min(100, Math.max(0, data.completionRate))}%` }} /></div></div>
            <div className="sm:border-l sm:border-stone-100 sm:pl-5"><p className="text-sm font-medium text-stone-700">Active streak summary</p><p className="mt-1 text-lg font-semibold text-stone-950">{activeStreaks.length} active · {longestStreak} day best</p></div>
          </div>
        </section>

        <HabitList
          habits={data.habits}
          onToggle={toggleHabit}
          onEdit={openEdit}
          onArchive={archiveHabit}
          onDelete={deleteHabit}
          onCreate={openCreate}
        />
        <div className="lg:col-span-5">
          <GardenCanvas
            gardenItems={data.gardenItems}
            lockedPlants={data.lockedPlants}
            newlyUnlockedPlant={newlyUnlockedPlant}
            onDismissUnlock={() => setNewlyUnlockedPlant(null)}
          />
        </div>
      </div>

      <HabitModal
        key={editingHabit?.habit.id ?? "create"}
        open={modalOpen}
        habit={editingHabit}
        onClose={closeModal}
        onSaved={onHabitSaved}
      />
    </div>
  );
}

export default function DashboardPage() {
  return <AuthGuard><DashboardContent /></AuthGuard>;
}
