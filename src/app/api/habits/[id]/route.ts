import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { updateHabitSchema } from "@/lib/validators";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function findOwnedHabit(id: string, userId: string) {
  const habit = await prisma.habit.findUnique({ where: { id } });

  if (!habit) {
    return { habit: null, status: 404 as const };
  }

  if (habit.userId !== userId) {
    return { habit: null, status: 403 as const };
  }

  return { habit, status: 200 as const };
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const ownership = await findOwnedHabit(id, user.id);

  if (ownership.status === 404) {
    return NextResponse.json({ error: "Habit not found" }, { status: 404 });
  }

  if (ownership.status === 403) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = updateHabitSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid habit data",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  if (Object.keys(parsed.data).length === 0) {
    return NextResponse.json(
      { error: "At least one habit field is required" },
      { status: 400 },
    );
  }

  const habit = await prisma.habit.update({
    where: { id },
    data: parsed.data,
    include: { streak: true },
  });

  return NextResponse.json({ habit }, { status: 200 });
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const ownership = await findOwnedHabit(id, user.id);

  if (ownership.status === 404) {
    return NextResponse.json({ error: "Habit not found" }, { status: 404 });
  }

  if (ownership.status === 403) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.habit.delete({ where: { id } });

  return NextResponse.json({ deleted: true }, { status: 200 });
}
