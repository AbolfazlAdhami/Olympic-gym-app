"use client";

import { startTransition, useActionState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { Button, Card, FormMessage, InputField } from "@ui";
import type { Exercise } from "@/types/catalog";
import type { ProgramExercise } from "@/types/program";
import { saveProgram } from "@/lib/staff/actions/programs";

const fields = [
  { name: "day", label: "روز", max: 7 },
  { name: "sets", label: "ست", max: 20 },
  { name: "reps", label: "تکرار", max: 100 },
] as const;

const maxExercises = 70;
type ProgramDraftFields = { title: string; exercises: ProgramExercise[] };

export function ProgramDraft({ exercises }: { exercises: Exercise[] | null }) {
  const [state, save, pending] = useActionState(saveProgram, {});
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProgramDraftFields>({
    defaultValues: { title: "", exercises: [] },
  });
  const { fields: selected, append, remove } = useFieldArray({ control, name: "exercises", rules: { minLength: 1, maxLength: maxExercises } });

  function add(exercise: Exercise) {
    if (selected.length >= maxExercises) return;
    append({ exerciseId: exercise.id, name: exercise.name, day: 1, sets: 3, reps: 10 }, { shouldFocus: false });
  }

  const submit = handleSubmit(({ title, exercises }) => {
    const form = new FormData();
    form.set("title", title);
    for (const { exerciseId, day, sets, reps } of exercises) {
      form.append("exerciseId", exerciseId);
      form.append("day", String(day));
      form.append("sets", String(sets));
      form.append("reps", String(reps));
    }
    startTransition(() => save(form));
  });

  return (
    <div className="grid items-start gap-5 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <Card className="p-5" aria-labelledby="exercise-results-title">
        <h2 id="exercise-results-title" className="mb-3 text-lg">
          حرکات منتشرشده
        </h2>
        {!exercises ? (
          <p className="text-muted-foreground">فهرست حرکات در دسترس نیست.</p>
        ) : exercises.length === 0 ? (
          <p className="text-muted-foreground">حرکتی پیدا نشد.</p>
        ) : (
          <ul className="divide-y divide-border">
            {exercises.map((exercise) => (
              <li key={exercise.id} className="flex items-center justify-between gap-3 py-2">
                <span>{exercise.name}</span>
                <Button variant="outline" aria-label={`افزودن ${exercise.name}`} disabled={pending || selected.length >= maxExercises} onClick={() => add(exercise)}>
                  افزودن
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="p-5" aria-labelledby="draft-title">
        <h2 id="draft-title" className="mb-4 text-lg">
          پیش‌نویس برنامه
        </h2>
        <form action={save} onSubmit={submit} noValidate>
          <fieldset disabled={pending} className="grid gap-4">
            <InputField
              id="program-title"
              label="نام برنامه"
              required
              maxLength={100}
              error={errors.title?.message}
              {...register("title", { validate: (value) => (Boolean(value.trim()) && value.length <= 100) || "نام برنامه را بررسی کنید." })}
            />
            {selected.length === 0 && <p className="text-sm text-muted-foreground">یک حرکت به برنامه اضافه کنید.</p>}
            {selected.map((item, index) => (
              <fieldset key={item.id} className="rounded-control border border-border p-3">
                <legend className="px-1 font-bold">{item.name}</legend>
                <div className="grid grid-cols-3 gap-2">
                  {fields.map((field) => (
                    <InputField
                      key={field.name}
                      id={`exercise-${index}-${field.name}`}
                      label={field.label}
                      type="number"
                      dir="ltr"
                      min={1}
                      max={field.max}
                      required
                      error={errors.exercises?.[index]?.[field.name]?.message}
                      {...register(`exercises.${index}.${field.name}`, {
                        valueAsNumber: true,
                        validate: (value) => (Number.isInteger(value) && value >= 1 && value <= field.max) || "مقدار این فیلد را بررسی کنید.",
                      })}
                    />
                  ))}
                </div>
                <Button className="mt-2" variant="outline" aria-label={`حذف ${item.name}`} onClick={() => remove(index)}>
                  حذف
                </Button>
              </fieldset>
            ))}
            <Button type="submit" disabled={!selected.length}>
              {pending ? "در حال ذخیره…" : "ذخیرهٔ برنامه"}
            </Button>
          </fieldset>
          {state.error && (
            <FormMessage tone="error" className="mt-3">
              {state.error}
            </FormMessage>
          )}
        </form>
      </Card>
    </div>
  );
}
