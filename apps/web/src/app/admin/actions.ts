"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { clearStaffSession, isProgramSummary, requireStaff, setStaffSession, staffRequest } from "@/lib/staff";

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
    const signup = await staffRequest("staff/signup", "POST", { phone, password, inviteCode: inviteCode.trim() });
    if (signup.status === 204) redirect("/admin/login?registered=1");
    return { error: signup.status === 503
      ? "سرویس ثبت‌نام در دسترس نیست. دوباره تلاش کنید."
      : "ثبت‌نام انجام نشد. شماره و دعوت‌نامه را بررسی کنید." };
  }

  if (mode === "coach") {
    const result = await staffRequest("staff/coach-applications", "POST", { phone, password });
    if (result.status === 204) redirect("/admin/login?applied=1");
    return { error: result.status === 503
      ? "سرویس ثبت‌نام در دسترس نیست. دوباره تلاش کنید."
      : "ثبت درخواست انجام نشد. شمارهٔ همراه و رمز عبور را بررسی کنید." };
  }

  const login = await staffRequest("staff/login", "POST", { phone, password });
  const role = login.status === 200 ? await setStaffSession(login.data) : null;
  if (role) redirect(role === "admin" ? "/admin" : "/admin/coach");
  if (login.status === 409) return { error: "درخواست مربی‌گری شما در انتظار تأیید مدیر است." };
  return { error: login.status === 503
    ? "سرویس ورود در دسترس نیست. دوباره تلاش کنید."
    : "ورود انجام نشد. شماره و رمز عبور را بررسی کنید." };
}

export async function approveCoach(form: FormData) {
  await requireStaff(true);
  const id = form.get("id");
  if (typeof id !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) {
    redirect("/admin/coach-applications?result=error");
  }
  const result = await staffRequest(`staff/coach-applications/${id}/approve`, "POST");
  redirect(`/admin/coach-applications?result=${result.status === 204 ? "approved" : "error"}`);
}

export async function staffLogout() {
  await clearStaffSession();
  redirect("/admin/login");
}

export async function setCoachStudent(form: FormData) {
  await requireStaff(true);
  const coachPhone = form.get("coachPhone");
  const studentPhone = form.get("studentPhone");
  const intent = form.get("intent");
  if (typeof coachPhone !== "string" || typeof studentPhone !== "string" || (intent !== "assign" && intent !== "remove")) {
    redirect("/admin/users?assignment=invalid");
  }
  const result = await staffRequest("staff/coach-students", "POST", { coachPhone, studentPhone, assigned: intent === "assign" });
  const status = result.status === 204 ? intent : result.status === 503 ? "unavailable" : "invalid";
  redirect(`/admin/users?assignment=${status}`);
}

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

  const exercises = ids.map((exerciseId, index) => ({
    exerciseId, day: Number(days[index]), sets: Number(sets[index]), reps: Number(reps[index]),
  }));
  const result = await staffRequest("staff/programs", "POST", { title, exercises });
  if (result.status === 201 && isProgramSummary(result.data)) {
    revalidatePath("/admin/coach");
    redirect(`/admin/coach/programs/${result.data.id}`);
  }
  if (result.status === 401 || result.status === 403) return { error: "برای ذخیرهٔ برنامه دوباره وارد پنل شوید." };
  return { error: result.status === 503 ? "سرویس برنامه در دسترس نیست." : "حرکات و مقادیر برنامه را بررسی کنید." };
}
