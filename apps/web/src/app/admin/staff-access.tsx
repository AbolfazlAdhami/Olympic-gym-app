"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { staffAccessAction } from "./actions";

export function StaffAccess({ mode, registered, applied }: { mode: "login" | "signup" | "coach"; registered?: boolean; applied?: boolean }) {
  const [state, action, pending] = useActionState(staffAccessAction.bind(null, mode), {});
  const signup = mode === "signup";
  const coach = mode === "coach";
  const title = coach ? "ثبت‌نام مربی" : signup ? "ثبت‌نام با دعوت‌نامه" : "ورود کارکنان";

  return (
    <main className="mx-auto grid min-h-svh w-full max-w-5xl content-center gap-8 px-5 py-12 md:grid-cols-2 md:items-center md:gap-16">
      <header className="grid gap-4 border-s-4 border-primary ps-5">
        <Link href="/" className="w-fit font-bold text-primary-text">المپیک</Link>
        <h1 className="text-4xl font-bold leading-tight md:text-5xl">{title}</h1>
        <p className="max-w-sm text-muted-foreground">پنل مدیریت و برنامه‌نویسی تمرین برای مدیران و مربیان المپیک.</p>
      </header>

      <Card className="grid gap-5 p-6 sm:p-8" aria-labelledby="access-title">
        <h2 id="access-title" className="text-xl">{coach ? "درخواست مربی‌گری" : signup ? "اطلاعات دعوت‌نامه" : "ورود با شمارهٔ همراه"}</h2>
        {coach && <p>پس از تأیید مدیر می‌توانید وارد داشبورد مربی شوید.</p>}
        {registered && <p role="status">ثبت‌نام انجام شد. اگر مربی هستید، پس از تأیید مدیر می‌توانید وارد شوید.</p>}
        {applied && <p role="status">درخواست ثبت شد و در انتظار تأیید مدیر است.</p>}
        <form action={action} className="grid gap-4">
          <fieldset disabled={pending} className="grid gap-4">
            <div className="grid gap-1">
              <label htmlFor="staff-phone">شمارهٔ همراه</label>
              <Input id="staff-phone" name="phone" type="tel" required maxLength={32} dir="ltr" autoComplete="username" />
            </div>
            {signup && (
              <div className="grid gap-1">
                <label htmlFor="staff-invite">کد دعوت</label>
                <Input id="staff-invite" name="inviteCode" required minLength={43} maxLength={43} dir="ltr" autoComplete="off" />
              </div>
            )}
            <div className="grid gap-1">
              <label htmlFor="staff-password">رمز عبور</label>
              <Input id="staff-password" name="password" type="password" required minLength={12} maxLength={128} dir="ltr" autoComplete={mode !== "login" ? "new-password" : "current-password"} />
            </div>
            <Button type="submit">{pending ? "در حال بررسی…" : coach ? "ثبت درخواست" : signup ? "ثبت‌نام" : "ورود"}</Button>
          </fieldset>
          {state.error && <p role="alert" className="text-sm text-primary-text">{state.error}</p>}
        </form>
        <Link className="w-fit text-sm font-bold text-primary-text underline underline-offset-4" href={mode === "login" ? "/admin/coach-signup" : "/admin/login"}>
          {mode === "login" ? "ثبت‌نام مربی" : "بازگشت به ورود"}
        </Link>
        {mode === "login" && <Link href="/admin/signup" className="w-fit text-sm text-primary-text underline">ثبت‌نام با دعوت‌نامه</Link>}
      </Card>
    </main>
  );
}
