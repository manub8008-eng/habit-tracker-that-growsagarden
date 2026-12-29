import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.plant.upsert({
    where: { slug: "sun-sprout" },
    update: {
      name: "Sun Sprout",
      description: "A bright little sprout that grows from every beginning.",
      unlockRule: "starter",
      unlockThreshold: 0,
      maxStage: 4,
    },
    create: {
      slug: "sun-sprout",
      name: "Sun Sprout",
      description: "A bright little sprout that grows from every beginning.",
      unlockRule: "starter",
      unlockThreshold: 0,
      maxStage: 4,
    },
  });

  await prisma.plant.upsert({
    where: { slug: "lavender-bush" },
    update: {
      name: "Lavender Bush",
      description: "A fragrant bush earned through a short streak.",
      unlockRule: "streak_days",
      unlockThreshold: 3,
      maxStage: 4,
    },
    create: {
      slug: "lavender-bush",
      name: "Lavender Bush",
      description: "A fragrant bush earned through a short streak.",
      unlockRule: "streak_days",
      unlockThreshold: 3,
      maxStage: 4,
    },
  });

  await prisma.plant.upsert({
    where: { slug: "cherry-bonsai" },
    update: {
      name: "Cherry Bonsai",
      description: "A carefully tended bonsai for a week-long streak.",
      unlockRule: "streak_days",
      unlockThreshold: 7,
      maxStage: 4,
    },
    create: {
      slug: "cherry-bonsai",
      name: "Cherry Bonsai",
      description: "A carefully tended bonsai for a week-long streak.",
      unlockRule: "streak_days",
      unlockThreshold: 7,
      maxStage: 4,
    },
  });

  await prisma.plant.upsert({
    where: { slug: "golden-sunflower" },
    update: {
      name: "Golden Sunflower",
      description: "A radiant sunflower earned through consistent completions.",
      unlockRule: "total_completions",
      unlockThreshold: 25,
      maxStage: 4,
    },
    create: {
      slug: "golden-sunflower",
      name: "Golden Sunflower",
      description: "A radiant sunflower earned through consistent completions.",
      unlockRule: "total_completions",
      unlockThreshold: 25,
      maxStage: 4,
    },
  });

  await prisma.plant.upsert({
    where: { slug: "moonlight-orchid" },
    update: {
      name: "Moonlight Orchid",
      description: "A rare orchid reserved for a month-long streak.",
      unlockRule: "streak_days",
      unlockThreshold: 30,
      maxStage: 4,
    },
    create: {
      slug: "moonlight-orchid",
      name: "Moonlight Orchid",
      description: "A rare orchid reserved for a month-long streak.",
      unlockRule: "streak_days",
      unlockThreshold: 30,
      maxStage: 4,
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
