import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "./prisma",
  migrations: { seed: "node --import tsx prisma/seed-exercises.ts" },
});
