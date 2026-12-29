import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createHabitSchema } from "@/lib/validators";

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const habits = await prisma.habit.findMany({
    where: {
      userId: user.id,
      isArchived: false,
    },
    include: { streak: true },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ habits }, { status: 200 });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createHabitSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid habit data",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const habit = await prisma.$transaction(async (tx) => {
    const createdHabit = await tx.habit.create({
      data: {
        ...parsed.data,
        userId: user.id,
      },
    });

    await tx.streak.create({
      data: {
        habitId: createdHabit.id,
        userId: user.id,
        currentStreak: 0,
        longestStreak: 0,
      },
    });

    return tx.habit.findUniqueOrThrow({
      where: { id: createdHabit.id },
      include: { streak: true },
    });
  });

  return NextResponse.json({ habit }, { status: 201 });
}
