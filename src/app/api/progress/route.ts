import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { ProgressResponse } from "@/types";

const RANGE_DAYS: Record<string, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const range = request.nextUrl.searchParams.get("range") ?? "30d";
  const days = RANGE_DAYS[range];

  if (!days) {
    return NextResponse.json(
      { error: "range must be one of: 7d, 30d, 90d" },
      { status: 400 },
    );
  }

  const endDate = new Date();
  endDate.setUTCHours(0, 0, 0, 0);

  const startDate = new Date(endDate);
  startDate.setUTCDate(startDate.getUTCDate() - (days - 1));

  const completions = await prisma.habitCompletion.findMany({
    where: {
      userId: user.id,
      completedDate: {
        gte: startDate,
        lte: endDate,
      },
    },
    include: {
      habit: {
        select: {
          title: true,
          category: true,
        },
      },
    },
    orderBy: { completedDate: "asc" },
  });

  const dailyCounts = new Map<string, number>();
  const categoryCounts = new Map<string, number>();

  for (const completion of completions) {
    const date = completion.completedDate.toISOString().slice(0, 10);
    dailyCounts.set(date, (dailyCounts.get(date) ?? 0) + 1);
    categoryCounts.set(
      completion.habit.category,
      (categoryCounts.get(completion.habit.category) ?? 0) + 1,
    );
  }

  const dailyCompletionCounts = Array.from(dailyCounts.entries()).map(
    ([date, count]) => ({ date, count }),
  );

  const streaks = await prisma.streak.findMany({
    where: { userId: user.id },
    include: { habit: { select: { title: true } } },
    orderBy: { longestStreak: "desc" },
    take: 10,
  });

  const response: ProgressResponse = {
    dailyCompletionCounts,
    bestStreaks: streaks.map((streak) => ({
      habitId: streak.habitId,
      title: streak.habit.title,
      longestStreak: streak.longestStreak,
    })),
    categoryBreakdown: Array.from(categoryCounts.entries()).map(
      ([category, completionCount]) => ({
        category,
        completions: completionCount,
      }),
    ),
  };

  return NextResponse.json(response, { status: 200 });
}
