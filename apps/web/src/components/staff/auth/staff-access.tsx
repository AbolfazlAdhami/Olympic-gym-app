"use client";

import { startTransition, useActionState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { Button, FormMessage, InputField, PasswordField } from "@ui";
import { staffAccessAction } from "@/lib/staff/actions/auth";
import { StaffAccessLayout } from "./staff-access-layout";

type StaffCredentials = { phone: string; password: string; inviteCode: string };

export function StaffAccess({ mode, registered, applied }: { mode: "login" | "signup"; registered?: boolean; applied?: boolean }) {
  const [state, action, pending] = useActionState(staffAccessAction.bind(null, mode), {});
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StaffCredentials>({ defaultValues: { phone: "", password: "", inviteCode: "" } });
  const signup = mode === "signup";
  const title = signup ? "ثبت‌نام کارکنان" : "ورود کارکنان";
  const submit = handleSubmit(({ phone, password, inviteCode }) => {
    if (pending) return;
    const form = new FormData();
    form.set("phone", phone);
    form.set("password", password);
    if (signup) form.set("inviteCode", inviteCode);
    startTransition(() => action(form));
  });

  return (
    <StaffAccessLayout
      title={title}
      formTitle={signup ? "اطلاعات دعوت‌نامه" : "ورود با شمارهٔ همراه"}
      description={signup ? "برای ساخت حساب کارکنان، شمارهٔ همراهی را وارد کنید که دعوت‌نامه برای آن صادر شده است." : "پنل مدیریت و برنامه‌نویسی تمرین برای مدیران و مربیان المپیک."}
      footer={signup ? <Link href="/admin/login">بازگشت به ورود</Link> : (
        <>
          {(registered || state.pendingCoach) && <Link href="/admin/coach-signup?complete=1">تکمیل اطلاعات مربی‌گری</Link>}
          <Link href="/admin/coach-signup">ثبت‌نام مربی</Link>
          <Link href="/admin/signup">ثبت‌نام با دعوت‌نامه</Link>
        </>
      )}
    >
      {registered && <FormMessage>ثبت‌نام انجام شد. اگر مربی هستید، پیش از ورود اطلاعات مربی‌گری را تکمیل کنید.</FormMessage>}
      {applied && <FormMessage>درخواست ثبت شد و در انتظار تأیید مدیر است.</FormMessage>}
      <form action={action} onSubmit={submit} noValidate className="grid gap-5">
        <fieldset disabled={pending} className="grid min-w-0 gap-5">
          <InputField
            id="staff-phone"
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
          <PasswordField
            id="staff-password"
            label="رمز عبور"
            required
            minLength={12}
            maxLength={128}
            autoComplete={mode !== "login" ? "new-password" : "current-password"}
            hint={signup ? "۱۲ تا ۱۲۸ نویسه وارد کنید." : undefined}
            error={errors.password?.message}
            {...register("password", { validate: (value) => (value.length >= 12 && value.length <= 128) || "رمز عبور باید بین ۱۲ تا ۱۲۸ نویسه باشد." })}
          />
          <Button type="submit" size="large" busy={pending}>{pending ? "در حال بررسی…" : signup ? "ثبت‌نام کارکنان" : "ورود به پنل"}</Button>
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
