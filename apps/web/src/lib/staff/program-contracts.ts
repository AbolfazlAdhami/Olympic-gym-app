import type { ProgramExercise, ProgramSummary } from "@/types/program";
import { isRecord } from "@/utils";

export function isProgramSummary(value: unknown): value is ProgramSummary {
  return isRecord(value) && typeof value.id === "string" && typeof value.title === "string"
    && typeof value.createdAt === "string";
}

export function isProgramExercise(value: unknown): value is ProgramExercise {
  return isRecord(value) && typeof value.exerciseId === "string" && typeof value.name === "string"
    && typeof value.day === "number" && typeof value.sets === "number" && typeof value.reps === "number";
}
