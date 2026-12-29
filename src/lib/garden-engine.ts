import { prisma } from "./db";
import type { PlantDTO, ToggleHabitResponse } from "@/types";

const DAY_MS = 24 * 60 * 60 * 1000;

function parseDate(dateStr: string) {
  const date = new Date(`${dateStr}T00:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(dateStr) ||
    Number.isNaN(date.getTime()) ||
    dateKey(date) !== dateStr
  ) {
    throw new Error("Invalid date");
  }
  return date;
}

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function calculateStreak(dateStrings: string[], endDateStr?: string) {
  const uniqueDates = Array.from(new Set(dateStrings)).sort();
  if (uniqueDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  let longestStreak = 0;
  let running = 0;
  let previousTime: number | null = null;

  for (const dateStr of uniqueDates) {
    const time = parseDate(dateStr).getTime();
    if (previousTime !== null && time - previousTime === DAY_MS) {
      running += 1;
    } else {
      running = 1;
    }
    longestStreak = Math.max(longestStreak, running);
    previousTime = time;
  }

  const endingDateStr = endDateStr ?? uniqueDates[uniqueDates.length - 1];
  let cursor = parseDate(endingDateStr).getTime();
  let currentStreak = 0;
  const dateSet = new Set(uniqueDates);

  while (dateSet.has(dateKey(new Date(cursor)))) {
    currentStreak += 1;
    cursor -= DAY_MS;
  }

  return { currentStreak, longestStreak };
}

function toPlantDTO(plant: {
  id: number;
  slug: string;
  name: string;
  description: string;
  unlockRule: string;
  unlockThreshold: number;
  maxStage: number;
}): PlantDTO {
  return plant;
}

export async function toggleHabitCompletion(
  userId: string,
  habitId: string,
  dateStr: string,
): Promise<ToggleHabitResponse> {
  const completionDate = parseDate(dateStr);

  return prisma.$transaction(async (tx) => {
    const existing = await tx.habitCompletion.findUnique({
      where: {
        habitId_completedDate: {
          habitId,
          completedDate: completionDate,
        },
      },
    });

    let completed: boolean;

    if (existing) {
      completed = false;
      await tx.habitCompletion.delete({
        where: { id: existing.id },
      });
      const undoUser = await tx.user.findUniqueOrThrow({
        where: { id: userId },
        select: { totalCompletions: true },
      });
      await tx.user.update({
        where: { id: userId },
        data: {
          totalCompletions: Math.max(0, undoUser.totalCompletions - 1),
        },
      });
    } else {
      completed = true;
      await tx.habitCompletion.create({
        data: {
          habitId,
          userId,
          completedDate: completionDate,
        },
      });
      await tx.user.update({
        where: { id: userId },
        data: {
          totalCompletions: { increment: 1 },
        },
      });
    }

    const remainingDates = await tx.habitCompletion.findMany({
      where: { habitId, userId },
      select: { completedDate: true },
      orderBy: { completedDate: "asc" },
    });

    const dateStrings = remainingDates.map(({ completedDate }) => dateKey(completedDate));
    const streak = calculateStreak(
      dateStrings,
      completed ? dateStr : undefined,
    );

    await tx.streak.upsert({
      where: { habitId },
      update: {
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        lastCompletedDate:
          dateStrings.length > 0
            ? parseDate(dateStrings[dateStrings.length - 1])
            : null,
      },
      create: {
        habitId,
        userId,
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        lastCompletedDate:
          dateStrings.length > 0
            ? parseDate(dateStrings[dateStrings.length - 1])
            : null,
      },
    });

    let gardenUpdate = null;

    if (completed) {
      const gardenItems = await tx.userGarden.findMany({
        where: { userId },
        include: { plant: true },
        orderBy: { unlockedAt: "desc" },
      });

      const growthTarget = gardenItems.find(
        (item) => item.currentStage < item.plant.maxStage,
      );

      if (growthTarget) {
        const growthPoints = growthTarget.growthPoints + 10;
        const currentStage = Math.min(
          growthTarget.plant.maxStage,
          Math.floor(growthPoints / 30),
        );

        await tx.userGarden.update({
          where: { id: growthTarget.id },
          data: { growthPoints, currentStage },
        });

        gardenUpdate = {
          plantId: growthTarget.plantId,
          growthPoints,
          currentStage,
          maxStage: growthTarget.plant.maxStage,
        };
      }
    } else {
      const recentGardenItem = await tx.userGarden.findFirst({
        where: { userId },
        include: { plant: true },
        orderBy: { unlockedAt: "desc" },
      });

      if (recentGardenItem) {
        const growthPoints = Math.max(0, recentGardenItem.growthPoints - 10);
        const currentStage = Math.min(
          recentGardenItem.plant.maxStage,
          Math.floor(growthPoints / 30),
        );

        await tx.userGarden.update({
          where: { id: recentGardenItem.id },
          data: { growthPoints, currentStage },
        });

        gardenUpdate = {
          plantId: recentGardenItem.plantId,
          growthPoints,
          currentStage,
          maxStage: recentGardenItem.plant.maxStage,
        };
      }
    }

    const user = await tx.user.findUniqueOrThrow({
      where: { id: userId },
      select: { totalCompletions: true },
    });

    const streakRecords = await tx.streak.findMany({
      where: { userId },
      select: { longestStreak: true },
    });
    const bestStreak = streakRecords.reduce(
      (maximum, streakRecord) => Math.max(maximum, streakRecord.longestStreak),
      0,
    );

    const unlockedGardenItems = await tx.userGarden.findMany({
      where: { userId },
      select: { plantId: true },
    });
    const unlockedIds = new Set(unlockedGardenItems.map((item) => item.plantId));

    const catalog = await tx.plant.findMany({
      orderBy: [{ unlockThreshold: "asc" }, { id: "asc" }],
    });

    const highestPlot = await tx.userGarden.aggregate({
      where: { userId },
      _max: { plotIndex: true },
    });
    let nextPlotIndex = (highestPlot._max.plotIndex ?? -1) + 1;
    let newlyUnlockedPlant: PlantDTO | null = null;

    for (const plant of catalog) {
      if (unlockedIds.has(plant.id)) continue;

      const thresholdMet =
        (plant.unlockRule === "streak_days" && bestStreak >= plant.unlockThreshold) ||
        (plant.unlockRule === "total_completions" &&
          user.totalCompletions >= plant.unlockThreshold);

      if (!thresholdMet) continue;

      await tx.userGarden.create({
        data: {
          userId,
          plantId: plant.id,
          plotIndex: nextPlotIndex,
        },
      });
      unlockedIds.add(plant.id);
      newlyUnlockedPlant = toPlantDTO(plant);
      nextPlotIndex += 1;
    }

    return {
      completed,
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      gardenUpdate,
      newlyUnlockedPlant,
    };
  });
}
