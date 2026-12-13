import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "../src/generated/prisma/client.js";
import { defaultCatalogPath, loadCatalog, type CatalogExercise } from "../src/catalog/catalog-data.js";
import { validateSeedCatalog } from "../src/catalog/catalog-schema.js";

const BATCH_SIZE = 100;

function exerciseData(exercise: CatalogExercise): Prisma.ExerciseCreateInput {
  return {
    id: exercise.id,
    name: exercise.name,
    category: exercise.category,
    bodyPart: exercise.body_part,
    equipment: exercise.equipment,
    instructions: exercise.instructions,
    muscleGroup: exercise.muscle_group,
    secondaryMuscles: exercise.secondary_muscles,
    target: exercise.target,
    mediaId: exercise.media_id,
    image: exercise.image,
    gifUrl: exercise.gif_url,
    sourceCreatedAt: new Date(exercise.created_at),
  };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args[0] !== undefined && args[0] !== "--check")) {
    throw new Error("Usage: seed-exercises.ts [--check]");
  }

  const path = process.env.CATALOG_FILE ? resolve(process.cwd(), process.env.CATALOG_FILE) : defaultCatalogPath();
  const { exercises, checksum } = loadCatalog(path);
  validateSeedCatalog(exercises);
  console.log(`Validated ${exercises.length} exercises (sha256: ${checksum}).`);
  if (args[0] === "--check") return;

  const envFile = resolve(process.cwd(), ".env");
  if (!process.env.DATABASE_URL && existsSync(envFile)) process.loadEnvFile(envFile);
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required to seed exercises");

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  try {
    for (let offset = 0; offset < exercises.length; offset += BATCH_SIZE) {
      const batch = exercises.slice(offset, offset + BATCH_SIZE);
      await prisma.$transaction(
        batch.map((exercise) => {
          const { id, ...fields } = exerciseData(exercise);
          return prisma.exercise.upsert({ where: { id }, create: { id, ...fields }, update: fields });
        }),
      );
      console.log(`Seeded ${Math.min(offset + BATCH_SIZE, exercises.length)}/${exercises.length} exercises.`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Exercise seed failed");
  process.exitCode = 1;
});
