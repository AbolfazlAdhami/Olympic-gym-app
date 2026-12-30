"use client";

import { startTransition, useActionState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { Button, Card, FormMessage, InputField } from "@ui";
import { staffAccessAction } from "@/lib/staff/actions/auth";

type StaffCredentials = { phone: string; password: string; inviteCode: string };

export function StaffAccess({ mode, registered, applied }: { mode: "login" | "signup" | "coach"; registered?: boolean; applied?: boolean }) {
  const [state, action, pending] = useActionState(staffAccessAction.bind(null, mode), {});
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StaffCredentials>({ defaultValues: { phone: "", password: "", inviteCode: "" } });
  const signup = mode === "signup";
  const coach = mode === "coach";
  const title = coach ? "ثبت‌نام مربی" : signup ? "ثبت‌نام با دعوت‌نامه" : "ورود کارکنان";
  const submit = handleSubmit(({ phone, password, inviteCode }) => {
    const form = new FormData();
    form.set("phone", phone);
    form.set("password", password);
    if (signup) form.set("inviteCode", inviteCode);
    startTransition(() => action(form));
  });

  return (
    <main className="mx-auto grid min-h-svh w-full max-w-5xl content-center gap-8 px-5 py-12 md:grid-cols-2 md:items-center md:gap-16">
      <header className="grid gap-4 border-s-4 border-primary ps-5">
        <Link href="/" className="w-fit font-bold text-primary-text">
          المپیک
        </Link>
        <h1 className="text-4xl font-bold leading-tight md:text-5xl">{title}</h1>
        <p className="max-w-sm text-muted-foreground">پنل مدیریت و برنامه‌نویسی تمرین برای مدیران و مربیان المپیک.</p>
      </header>

      <Card className="grid gap-5 p-6 sm:p-8" aria-labelledby="access-title">
        <h2 id="access-title" className="text-xl">
          {coach ? "درخواست مربی‌گری" : signup ? "اطلاعات دعوت‌نامه" : "ورود با شمارهٔ همراه"}
        </h2>
        {coach && <p>پس از تأیید مدیر می‌توانید وارد داشبورد مربی شوید.</p>}
        {registered && <FormMessage>ثبت‌نام انجام شد. اگر مربی هستید، پس از تأیید مدیر می‌توانید وارد شوید.</FormMessage>}
        {applied && <FormMessage>درخواست ثبت شد و در انتظار تأیید مدیر است.</FormMessage>}
        <form action={action} onSubmit={submit} noValidate className="grid gap-4">
          <fieldset disabled={pending} className="grid gap-4">
            <InputField
              id="staff-phone"
              label="شمارهٔ همراه"
              type="tel"
              required
              maxLength={32}
              dir="ltr"
              autoComplete="username"
              error={errors.phone?.message}
              {...register("phone", { validate: (value) => (Boolean(value.trim()) && value.length <= 32) || "شمارهٔ همراه را بررسی کنید." })}
            />
            {signup && (
              <InputField
                id="staff-invite"
                label="کد دعوت"
                required
                minLength={43}
                maxLength={43}
                dir="ltr"
                autoComplete="off"
                error={errors.inviteCode?.message}
                {...register("inviteCode", { validate: (value) => /^[A-Za-z0-9_-]{43}$/.test(value.trim()) || "کد دعوت را بررسی کنید." })}
              />
            )}
            <InputField
              id="staff-password"
              label="رمز عبور"
              type="password"
              required
              minLength={12}
              maxLength={128}
              dir="ltr"
              autoComplete={mode !== "login" ? "new-password" : "current-password"}
              error={errors.password?.message}
              {...register("password", { validate: (value) => (value.length >= 12 && value.length <= 128) || "رمز عبور باید بین ۱۲ تا ۱۲۸ نویسه باشد." })}
            />
            <Button type="submit">{pending ? "در حال بررسی…" : coach ? "ثبت درخواست" : signup ? "ثبت‌نام" : "ورود"}</Button>
          </fieldset>
          {state.error && (
            <FormMessage tone="error" className="text-sm">
              {state.error}
            </FormMessage>
          )}
        </form>
        <Link className="w-fit text-sm font-bold text-primary-text underline underline-offset-4" href={mode === "login" ? "/admin/coach-signup" : "/admin/login"}>
          {mode === "login" ? "ثبت‌نام مربی" : "بازگشت به ورود"}
        </Link>
        {mode === "login" && (
          <Link href="/admin/signup" className="w-fit text-sm text-primary-text underline">
            ثبت‌نام با دعوت‌نامه
          </Link>
        )}
      </Card>
    </main>
  );
}
