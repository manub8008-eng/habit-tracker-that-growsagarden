import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type {
  DashboardHabit,
  DashboardResponse,
  HabitDTO,
  StreakDTO,
  UserGardenItemDTO,
  PlantDTO,
} from "@/types";

function utcToday() {
  return new Date().toISOString().slice(0, 10);
}

function parseUtcDate(dateStr: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const date = new Date(`${dateStr}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateStr) {
    return null;
  }
  return date;
}

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const requestedDate = request.nextUrl.searchParams.get("date") ?? utcToday();
  const date = parseUtcDate(requestedDate);

  if (!date) {
    return NextResponse.json(
      { error: "date must be a valid YYYY-MM-DD value" },
      { status: 400 },
    );
  }

  const [habits, gardenItems, unlockedPlants, catalog] = await Promise.all([
    prisma.habit.findMany({
      where: { userId: user.id, isArchived: false },
      include: { streak: true, completions: { where: { completedDate: date } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.userGarden.findMany({
      where: { userId: user.id },
      include: { plant: true },
      orderBy: { plotIndex: "asc" },
    }),
    prisma.userGarden.findMany({
      where: { userId: user.id },
      select: { plantId: true },
    }),
    prisma.plant.findMany({ orderBy: { id: "asc" } }),
  ]);

  const dashboardHabits: DashboardHabit[] = habits.map((habit) => ({
    habit: {
      id: habit.id,
      userId: habit.userId,
      title: habit.title,
      description: habit.description,
      category: habit.category,
      color: habit.color,
      icon: habit.icon,
      isArchived: habit.isArchived,
      createdAt: habit.createdAt.toISOString(),
      updatedAt: habit.updatedAt.toISOString(),
    } satisfies HabitDTO,
    completedToday: habit.completions.length > 0,
    streak: habit.streak
      ? ({
          habitId: habit.streak.habitId,
          userId: habit.streak.userId,
          currentStreak: habit.streak.currentStreak,
          longestStreak: habit.streak.longestStreak,
          lastCompletedDate: habit.streak.lastCompletedDate?.toISOString().slice(0, 10) ?? null,
        } satisfies StreakDTO)
      : null,
  }));

  const completionRate = habits.length === 0
    ? 0
    : Math.round((habits.filter((habit) => habit.completions.length > 0).length / habits.length) * 100);

  const garden: UserGardenItemDTO[] = gardenItems.map((item) => ({
    id: item.id,
    userId: item.userId,
    plantId: item.plantId,
    growthPoints: item.growthPoints,
    currentStage: item.currentStage,
    plotIndex: item.plotIndex,
    unlockedAt: item.unlockedAt.toISOString(),
    plant: item.plant,
  }));

  const unlockedIds = new Set(unlockedPlants.map((item) => item.plantId));
  const lockedPlants: PlantDTO[] = catalog
    .filter((plant) => !unlockedIds.has(plant.id))
    .map((plant) => ({ ...plant }));

  const response: DashboardResponse = {
    habits: dashboardHabits,
    completionRate,
    gardenItems: garden,
    lockedPlants,
  };

  return NextResponse.json(response, { status: 200 });
}
