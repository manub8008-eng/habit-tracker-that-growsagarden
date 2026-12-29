import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authCookieOptions, signToken } from "@/lib/auth";
import { registerSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid registration data", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  try {
    const user = await prisma.$transaction(async (tx) => {
      const starterPlant = await tx.plant.findUnique({
        where: { slug: "sun-sprout" },
      });

      if (!starterPlant) {
        throw new Error("Starter plant has not been seeded");
      }

      const createdUser = await tx.user.create({
        data: {
          name: parsed.data.name,
          email,
          passwordHash,
        },
        select: {
          id: true,
          name: true,
          email: true,
        },
      });

      await tx.userGarden.create({
        data: {
          userId: createdUser.id,
          plantId: starterPlant.id,
          plotIndex: 0,
        },
      });

      return createdUser;
    });

    const token = await signToken(user.id);
    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set("session", token, authCookieOptions);
    return response;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    throw error;
  }
}
