import { PROGRAM_LIMITS, type MemberProgramInput, type SavedMemberProgram } from "@gym-app/shared";
import { parseLocalizedInteger } from "../../lib/parse-localized-integer";

export interface ProgramRow {
  exerciseId: string;
  name: string;
  day: number;
  sets: string;
  reps: string;
}

export function programFormRows(saved: SavedMemberProgram | null): ProgramRow[] {
  return saved?.exercises.map((row) => ({ ...row, sets: String(row.sets), reps: String(row.reps) })) ?? [];
}

export function programPayload(title: string, rows: readonly ProgramRow[]): MemberProgramInput | string {
  const name = title.trim();
  if (!name || name.length > PROGRAM_LIMITS.title) return "نام برنامه را وارد کن.";
  if (!rows.length) return "حداقل یک حرکت به برنامه اضافه کن.";

  const exercises = rows.map(({ exerciseId, day, sets, reps }) => ({
    exerciseId, day, sets: parseLocalizedInteger(sets), reps: parseLocalizedInteger(reps),
  }));
  if (exercises.some(({ sets, reps }) => !Number.isInteger(sets) || sets < 1 || sets > PROGRAM_LIMITS.sets
    || !Number.isInteger(reps) || reps < 1 || reps > PROGRAM_LIMITS.reps)) {
    return "تعداد ست باید بین ۱ تا ۲۰ و تعداد تکرار بین ۱ تا ۱۰۰ باشد.";
  }
  return { title: name, exercises };
}
