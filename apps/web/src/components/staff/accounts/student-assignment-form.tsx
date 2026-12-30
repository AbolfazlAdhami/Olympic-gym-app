"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { Button, FormMessage, InputField } from "@ui";
import { setCoachStudent } from "@/lib/staff/actions/accounts";

type AssignmentFields = { coachPhone: string; studentPhone: string };

export function StudentAssignmentForm() {
  const [state, action, pending] = useActionState(setCoachStudent, {});
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AssignmentFields>({ defaultValues: { coachPhone: "", studentPhone: "" } });

  function submit(event: FormEvent<HTMLFormElement>) {
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const form = new FormData(event.currentTarget, submitter);
    void handleSubmit(() => startTransition(() => action(form)))(event);
  }

  return (
    <form action={action} onSubmit={submit} noValidate>
      <fieldset disabled={pending} className="grid gap-3">
        <InputField
          id="assignment-coach"
          label="شمارهٔ همراه مربی"
          dir="ltr"
          type="tel"
          required
          maxLength={32}
          error={errors.coachPhone?.message}
          {...register("coachPhone", { validate: (value) => (Boolean(value.trim()) && value.length <= 32) || "شمارهٔ همراه مربی را بررسی کنید." })}
        />
        <InputField
          id="assignment-student"
          label="شمارهٔ همراه شاگرد"
          dir="ltr"
          type="tel"
          required
          maxLength={32}
          error={errors.studentPhone?.message}
          {...register("studentPhone", { validate: (value) => (Boolean(value.trim()) && value.length <= 32) || "شمارهٔ همراه شاگرد را بررسی کنید." })}
        />
        <div className="flex flex-wrap gap-2">
          <Button type="submit" name="intent" value="assign">
            اختصاص شاگرد
          </Button>
          <Button type="submit" name="intent" value="remove" variant="outline">
            حذف ارتباط
          </Button>
        </div>
      </fieldset>
      {state.error && <FormMessage tone="error" className="mt-3">{state.error}</FormMessage>}
    </form>
  );
}
