"use client";

import { useActionState, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Exercise } from "@/lib/catalog";
import { saveProgram } from "../actions";

const fields = [
  { name: "day", label: "روز", max: 7 },
  { name: "sets", label: "ست", max: 20 },
  { name: "reps", label: "تکرار", max: 100 },
] as const;

type DraftRow = { row: number; exercise: Exercise; day: string; sets: string; reps: string };

export function ProgramDraft({ exercises }: { exercises: Exercise[] | null }) {
  const nextRow = useRef(0);
  const [title, setTitle] = useState("");
  const [selected, setSelected] = useState<DraftRow[]>([]);
  const [state, save, pending] = useActionState(saveProgram, {});

  function add(exercise: Exercise) {
    const row = nextRow.current++;
    setSelected(current => current.length < 70 ? [...current, { row, exercise, day: "1", sets: "3", reps: "10" }] : current);
  }

  function update(row: number, field: typeof fields[number]["name"], value: string) {
    setSelected(current => current.map(item => item.row === row ? { ...item, [field]: value } : item));
  }

  return (
    <div className="grid items-start gap-5 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <Card className="p-5" aria-labelledby="exercise-results-title">
        <h2 id="exercise-results-title" className="mb-3 text-lg">حرکات منتشرشده</h2>
        {!exercises ? <p className="text-muted-foreground">فهرست حرکات در دسترس نیست.</p> :
          exercises.length === 0 ? <p className="text-muted-foreground">حرکتی پیدا نشد.</p> :
          <ul className="divide-y divide-border">
            {exercises.map(exercise => (
              <li key={exercise.id} className="flex items-center justify-between gap-3 py-2">
                <span>{exercise.name}</span>
                <Button variant="outline" aria-label={`افزودن ${exercise.name}`} disabled={pending || selected.length >= 70} onClick={() => add(exercise)}>
                  افزودن
                </Button>
              </li>
            ))}
          </ul>}
      </Card>

      <Card className="p-5" aria-labelledby="draft-title">
        <h2 id="draft-title" className="mb-4 text-lg">پیش‌نویس برنامه</h2>
        <form action={save}>
          <fieldset disabled={pending} className="grid gap-4">
            <label htmlFor="program-title" className="grid gap-1">نام برنامه
              <Input id="program-title" name="title" required maxLength={100} value={title} onChange={event => setTitle(event.target.value)} />
            </label>
            {selected.length === 0 && <p className="text-sm text-muted-foreground">یک حرکت به برنامه اضافه کنید.</p>}
            {selected.map(item => (
              <fieldset key={item.row} className="rounded-control border border-border p-3">
                <legend className="px-1 font-bold">{item.exercise.name}</legend>
                <input type="hidden" name="exerciseId" value={item.exercise.id} />
                <div className="grid grid-cols-3 gap-2">
                  {fields.map(field => (
                    <label className="grid gap-1" key={field.name}>{field.label}
                      <Input type="number" dir="ltr" name={field.name} min={1} max={field.max} value={item[field.name]}
                        onChange={event => update(item.row, field.name, event.target.value)} required />
                    </label>
                  ))}
                </div>
                <Button className="mt-2" variant="outline" aria-label={`حذف ${item.exercise.name}`}
                  onClick={() => setSelected(current => current.filter(entry => entry.row !== item.row))}>
                  حذف
                </Button>
              </fieldset>
            ))}
            <Button type="submit" disabled={!selected.length}>{pending ? "در حال ذخیره…" : "ذخیرهٔ برنامه"}</Button>
          </fieldset>
          {state.error && <p role="alert" className="mt-3 text-primary-text">{state.error}</p>}
        </form>
      </Card>
    </div>
  );
}
