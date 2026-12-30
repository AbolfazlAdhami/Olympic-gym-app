"use server";

import { staffEndpoints } from "@endpoints";
import { redirect } from "next/navigation";
import { requireStaff, staffRequest } from "@features/staff/auth/staff-session";

export async function approveCoach(form: FormData) {
  await requireStaff(true);
  const id = form.get("id");
  if (typeof id !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) {
    redirect("/admin/coach-applications?result=error");
  }
  const result = await staffRequest(staffEndpoints.approveCoach(id), "POST");
  redirect(`/admin/coach-applications?result=${result.status === 204 ? "approved" : "error"}`);
}

export async function setCoachStudent(form: FormData) {
  await requireStaff(true);
  const coachPhone = form.get("coachPhone");
  const studentPhone = form.get("studentPhone");
  const intent = form.get("intent");
  if (typeof coachPhone !== "string" || typeof studentPhone !== "string" || (intent !== "assign" && intent !== "remove")) {
    redirect("/admin/users?assignment=invalid");
  }
  const result = await staffRequest(staffEndpoints.coachStudents, "POST", { coachPhone, studentPhone, assigned: intent === "assign" });
  const status = result.status === 204 ? intent : result.status === 503 ? "unavailable" : "invalid";
  redirect(`/admin/users?assignment=${status}`);
}
