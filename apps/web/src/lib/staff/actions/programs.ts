"use server";

import { staffEndpoints } from "@endpoints";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { staffRequest } from "@/lib/staff/session";
import type { ProgramExerciseInput } from "@/types/program";
import { isProgramSummary } from "../program-contracts";

type FormState = { error?: string };

export async function saveProgram(_state: FormState, form: FormData): Promise<FormState> {
  const title = form.get("title");
  const ids = form.getAll("exerciseId");
  const days = form.getAll("day");
  const sets = form.getAll("sets");
  const reps = form.getAll("reps");
  if (typeof title !== "string" || !title.trim() || title.length > 100 || !ids.length || ids.length > 70
    || ids.length !== days.length || ids.length !== sets.length || ids.length !== reps.length) {
    return { error: "نام برنامه و حرکات تمرینی را بررسی کنید." };
  }

  const exercises: ProgramExerciseInput[] = [];
  for (const [index, exerciseId] of ids.entries()) {
    const values = [days[index], sets[index], reps[index]];
    if (typeof exerciseId !== "string" || !values.every(value => typeof value === "string" && value.trim())) {
      return { error: "حرکات و مقادیر برنامه را بررسی کنید." };
    }
    const [day, setsPerExercise, repsPerSet] = values.map(Number);
    if (![day, setsPerExercise, repsPerSet].every(Number.isInteger)) {
      return { error: "حرکات و مقادیر برنامه را بررسی کنید." };
    }
    exercises.push({ exerciseId, day, sets: setsPerExercise, reps: repsPerSet });
  }
  const result = await staffRequest(staffEndpoints.programs, "POST", { title, exercises });
  if (result.status === 201 && isProgramSummary(result.data)) {
    revalidatePath("/admin/coach");
    redirect(`/admin/coach/programs/${result.data.id}`);
  }
  if (result.status === 401 || result.status === 403) return { error: "برای ذخیرهٔ برنامه دوباره وارد پنل شوید." };
  return { error: result.status === 503 ? "سرویس برنامه در دسترس نیست." : "حرکات و مقادیر برنامه را بررسی کنید." };
}
