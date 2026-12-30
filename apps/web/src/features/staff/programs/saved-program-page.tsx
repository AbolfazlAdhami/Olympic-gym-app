import { staffEndpoints } from "@endpoints";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Card } from "@ui";
import { isRecord } from "@/lib/api";
import { requireStaff, staffRequest } from "@features/staff/auth/staff-session";
import { isProgramExercise, isProgramSummary } from "./program-contracts";

export default async function SavedProgramPage({ id }: { id: string }) {
  await requireStaff();
  if (!/^[\da-f-]{36}$/i.test(id)) notFound();
  const { status, data } = await staffRequest(staffEndpoints.program(id));
  if (status === 401 || status === 403) redirect("/admin/login");
  if (status === 404 || status === 400) notFound();
  const exercises = isRecord(data) ? data.exercises : null;
  if (!isProgramSummary(data) || !Array.isArray(exercises)
    || !exercises.every(isProgramExercise)) throw new Error("Program API unavailable");

  const number = new Intl.NumberFormat("fa-IR");
  const days = Map.groupBy(exercises, exercise => exercise.day);

  return (
    <main className="mx-auto grid max-w-3xl gap-5 px-5 py-10">
      <Link href="/admin/coach" className="w-fit font-bold text-primary-text underline">برنامه‌های تمرینی</Link>
      <h1 className="text-3xl font-bold">{data.title}</h1>
      {[...days].sort(([first], [second]) => first - second).map(([day, exercises]) => (
        <Card key={day} className="p-5">
          <h2 className="mb-2 text-lg">روز {number.format(day)}</h2>
          <ul className="grid gap-2">
            {exercises.map(exercise => (
              <li key={exercise.exerciseId}>
                {exercise.name} · {number.format(exercise.sets)} ست × {number.format(exercise.reps)} تکرار
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </main>
  );
}
