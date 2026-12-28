import type { ProgramExerciseInput } from "@gym-app/shared";
import { BadRequestException } from "@nestjs/common";
import type { CatalogService } from "../catalog/catalog.service.js";

export function resolveProgramExercises(catalog: Pick<CatalogService, "get">, inputs: readonly ProgramExerciseInput[]) {
  const exerciseDays = new Set<string>();
  return inputs.map(({ exerciseId, day, sets, reps }) => {
    const exercise = catalog.get(exerciseId);
    const key = `${day}:${exerciseId}`;
    if (exerciseDays.has(key)) throw new BadRequestException("Exercise duplicated on a program day");
    exerciseDays.add(key);
    return { exerciseId, name: exercise.name, day, sets, reps };
  });
}
