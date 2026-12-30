import { isRecord } from "@/lib/api";

export type ProgramSummary = { id: string; title: string; createdAt: string };
export type ProgramExerciseInput = { exerciseId: string; day: number; sets: number; reps: number };
export type ProgramExercise = ProgramExerciseInput & { name: string };

export function isProgramSummary(value: unknown): value is ProgramSummary {
  return isRecord(value) && typeof value.id === "string" && typeof value.title === "string"
    && typeof value.createdAt === "string";
}

export function isProgramExercise(value: unknown): value is ProgramExercise {
  return isRecord(value) && typeof value.exerciseId === "string" && typeof value.name === "string"
    && typeof value.day === "number" && typeof value.sets === "number" && typeof value.reps === "number";
}
