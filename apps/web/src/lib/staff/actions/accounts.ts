"use server";

import { staffEndpoints } from "@endpoints";
import { redirect } from "next/navigation";
import { requireStaff, staffRequest } from "@/lib/staff/session";

export async function approveCoach(form: FormData) {
  await requireStaff(true);
  const id = form.get("id");
  if (typeof id !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) {
    redirect("/admin/coach-applications?result=error");
  }
  const result = await staffRequest(staffEndpoints.approveCoach(id), "POST");
  redirect(`/admin/coach-applications?result=${result.status === 204 ? "approved" : "error"}`);
}

export async function setCoachStudent(_state: { error?: string }, form: FormData): Promise<{ error?: string }> {
  await requireStaff(true);
  const coachPhone = form.get("coachPhone");
  const studentPhone = form.get("studentPhone");
  const intent = form.get("intent");
  if (typeof coachPhone !== "string" || typeof studentPhone !== "string" || (intent !== "assign" && intent !== "remove")) {
    return { error: "شمارهٔ همراه مربی و شاگرد را بررسی کنید." };
  }
  const result = await staffRequest(staffEndpoints.coachStudents, "POST", { coachPhone, studentPhone, assigned: intent === "assign" });
  if (result.status === 204) redirect(`/admin/users?assignment=${intent}`);
  return { error: result.status === 503
    ? "سرویس در دسترس نیست. دوباره تلاش کنید."
    : "شمارهٔ همراه مربی و شاگرد را بررسی کنید." };
}
