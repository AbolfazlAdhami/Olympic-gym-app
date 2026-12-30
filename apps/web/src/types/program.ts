export type ProgramSummary = { id: string; title: string; createdAt: string };
export type ProgramExerciseInput = { exerciseId: string; day: number; sets: number; reps: number };
export type ProgramExercise = ProgramExerciseInput & { name: string };
