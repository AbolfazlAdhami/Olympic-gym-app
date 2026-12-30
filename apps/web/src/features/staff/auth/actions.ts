"use server";

import { staffEndpoints } from "@endpoints";
import { redirect } from "next/navigation";
import { clearStaffSession, setStaffSession, staffRequest } from "./staff-session";

type FormState = { error?: string };

export async function staffAccessAction(mode: "login" | "signup" | "coach", _state: FormState, form: FormData): Promise<FormState> {
  const phone = form.get("phone");
  const password = form.get("password");
  const inviteCode = form.get("inviteCode");
  if (typeof phone !== "string" || !phone.trim() || phone.length > 32
    || typeof password !== "string" || password.length < 12 || password.length > 128) {
    return { error: "شمارهٔ همراه و رمز عبور را بررسی کنید." };
  }

  if (mode === "signup") {
    if (typeof inviteCode !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(inviteCode.trim())) {
      return { error: "کد دعوت را بررسی کنید." };
    }
    const signup = await staffRequest(staffEndpoints.signup, "POST", { phone, password, inviteCode: inviteCode.trim() });
    if (signup.status === 204) redirect("/admin/login?registered=1");
    return { error: signup.status === 503
      ? "سرویس ثبت‌نام در دسترس نیست. دوباره تلاش کنید."
      : "ثبت‌نام انجام نشد. شماره و دعوت‌نامه را بررسی کنید." };
  }

  if (mode === "coach") {
    const result = await staffRequest(staffEndpoints.directory["coach-applications"], "POST", { phone, password });
    if (result.status === 204) redirect("/admin/login?applied=1");
    return { error: result.status === 503
      ? "سرویس ثبت‌نام در دسترس نیست. دوباره تلاش کنید."
      : "ثبت درخواست انجام نشد. شمارهٔ همراه و رمز عبور را بررسی کنید." };
  }

  const login = await staffRequest(staffEndpoints.login, "POST", { phone, password });
  const role = login.status === 200 ? await setStaffSession(login.data) : null;
  if (role) redirect(role === "admin" ? "/admin" : "/admin/coach");
  if (login.status === 409) return { error: "درخواست مربی‌گری شما در انتظار تأیید مدیر است." };
  return { error: login.status === 503
    ? "سرویس ورود در دسترس نیست. دوباره تلاش کنید."
    : "ورود انجام نشد. شماره و رمز عبور را بررسی کنید." };
}

export async function staffLogout() {
  await clearStaffSession();
  redirect("/admin/login");
}
