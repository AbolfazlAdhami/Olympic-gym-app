"use client";

import Link from "next/link";
import { startTransition, useActionState } from "react";
import { useForm } from "react-hook-form";
import { Button, FormMessage, InputField, PasswordField, SelectField, TextareaField } from "@ui";
import { submitCoachApplication } from "@/lib/staff/actions/coach-application";
import { applicationTextLimits, coachingModes, isCoachingMode, readExperience, validApplicationText, type CoachApplicationFields } from "@/lib/staff/coach-application";
import { StaffAccessLayout } from "./staff-access-layout";

type CoachRegistrationValues = CoachApplicationFields & { phone: string; password: string };

const number = new Intl.NumberFormat("fa-IR");

export function CoachRegistrationForm({ complete }: { complete: boolean }) {
  const [state, action, pending] = useActionState(submitCoachApplication.bind(null, complete), {});
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CoachRegistrationValues>();

  const submit = handleSubmit((values) => {
    if (pending) return;
    const form = new FormData();
    for (const [field, value] of Object.entries(values)) form.set(field, value);
    startTransition(() => action(form));
  });

  function textField(field: keyof typeof applicationTextLimits) {
    const maxLength = applicationTextLimits[field];
    return {
      id: `coach-${field}`,
      required: field !== "certificate",
      maxLength,
      error: errors[field]?.message,
      ...register(field, {
        validate: (value) => (field === "certificate" && !value.trim()) || validApplicationText(value, maxLength) || `بین ۲ تا ${number.format(maxLength)} نویسه وارد کنید.`,
      }),
    };
  }

  return (
    <StaffAccessLayout
      title={complete ? "تکمیل درخواست مربی‌گری" : "ثبت‌نام مربی"}
      formTitle={complete ? "اطلاعات حساب و سابقهٔ مربی‌گری" : "درخواست مربی‌گری"}
      description="مدیر المپیک اطلاعات و سابقهٔ مربی‌گری شما را بررسی می‌کند. پس از تأیید می‌توانید وارد داشبورد مربی شوید."
      footer={
        <>
          <Link href="/admin/login">ورود به پنل</Link>
          <Link href={complete ? "/admin/coach-signup" : "/admin/coach-signup?complete=1"}>{complete ? "ثبت‌نام مربی جدید" : "تکمیل درخواست قبلی"}</Link>
        </>
      }
    >
      <form action={action} onSubmit={submit} noValidate className="grid gap-6">
        <fieldset disabled={pending} className="grid min-w-0 gap-6">
          <fieldset className="grid min-w-0 gap-4 sm:grid-cols-2">
            <legend className="mb-3 text-base font-bold">اطلاعات حساب</legend>
            {complete && <p className="text-sm text-muted-foreground sm:col-span-2">شمارهٔ همراه و رمز عبور حسابی را وارد کنید که قبلاً ساخته‌اید.</p>}
            <InputField
              id="coach-phone"
              label="شمارهٔ همراه"
              type="tel"
              required
              maxLength={32}
              dir="ltr"
              placeholder="0912 345 6789"
              autoComplete="username"
              error={errors.phone?.message}
              {...register("phone", { validate: (value) => (Boolean(value.trim()) && value.length <= 32) || "شمارهٔ همراه را بررسی کنید." })}
            />
            <PasswordField
              id="coach-password"
              label="رمز عبور"
              required
              minLength={12}
              maxLength={128}
              autoComplete={complete ? "current-password" : "new-password"}
              hint={complete ? undefined : "۱۲ تا ۱۲۸ نویسه وارد کنید."}
              error={errors.password?.message}
              {...register("password", { validate: (value) => (value.length >= 12 && value.length <= 128) || "رمز عبور را بررسی کنید." })}
            />
          </fieldset>
          <fieldset className="grid min-w-0 gap-4 border-t border-border pt-3 sm:grid-cols-2">
            <legend className="pe-3 text-base font-bold">اطلاعات مربی‌گری</legend>
            <InputField label="نام و نام خانوادگی" autoComplete="name" {...textField("fullName")} />
            <InputField label="شهر" autoComplete="address-level2" {...textField("city")} />
            <SelectField
              id="coach-mode"
              label="شیوهٔ مربی‌گری"
              required
              defaultValue=""
              error={errors.coachingMode?.message}
              {...register("coachingMode", { validate: (value) => isCoachingMode(value) || "شیوهٔ مربی‌گری را انتخاب کنید." })}
            >
              <option value="" disabled>
                انتخاب کنید
              </option>
              {Object.entries(coachingModes).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </SelectField>
            <InputField
              id="coach-experience"
              label="سابقهٔ مربی‌گری (سال)"
              type="number"
              inputMode="numeric"
              placeholder="۰"
              min={0}
              max={60}
              step={1}
              required
              error={errors.experienceYears?.message}
              {...register("experienceYears", { validate: (value) => readExperience(value) !== undefined || "تعداد سال را بین ۰ تا ۶۰ وارد کنید." })}
            />
            <InputField label="تخصص مربی‌گری" placeholder="مثلاً تمرین قدرتی" {...textField("specialty")} />
            <InputField
              label={
                <>
                  مدرک مربی‌گری <span className="font-normal text-muted-foreground">(اختیاری)</span>
                </>
              }
              placeholder="نام مدرک یا مؤسسه"
              {...textField("certificate")}
            />
            <div className="sm:col-span-2">
              <TextareaField className="resize-none" label="معرفی کوتاه و سوابق کاری" rows={5} {...textField("bio")} />
            </div>
          </fieldset>
          <Button type="submit" size="large" busy={pending}>
            {pending ? "در حال ارسال…" : complete ? "ذخیرهٔ اطلاعات مربی‌گری" : "ارسال درخواست مربی‌گری"}
          </Button>
        </fieldset>
        {state.error && (
          <FormMessage tone="error" className="text-sm">
            {state.error}
          </FormMessage>
        )}
      </form>
    </StaffAccessLayout>
  );
}
