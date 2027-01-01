"use server";

import { redirect } from "next/navigation";
import { staffEndpoints } from "@endpoints";
import { apiRequest } from "@/lib/api";
import { isRecord } from "@/utils";
import { readCoachApplication, type CoachApplicationDetails } from "../coach-application";
import { isSessionToken } from "../session";

type Credentials = { phone: string; password: string };
type FormState = { error?: string };

async function updatePendingApplication(credentials: Credentials, details: CoachApplicationDetails) {
  const login = await apiRequest(staffEndpoints.accountLogin, { method: "POST", body: credentials });
  if (login.status !== 200) return login.status;
  const { data } = login;
  if (!isRecord(data) || !isSessionToken(data.accessToken) || !isSessionToken(data.refreshToken)) return 503;

  try {
    const result = await apiRequest(staffEndpoints.ownCoachApplication, {
      method: "PUT", token: data.accessToken, body: details,
    });
    return result.status;
  } finally {
    await apiRequest(staffEndpoints.logout, { method: "POST", body: { refreshToken: data.refreshToken } });
  }
}

export async function submitCoachApplication(complete: boolean, _state: FormState, form: FormData): Promise<FormState> {
  const phone = form.get("phone");
  const password = form.get("password");
  if (typeof phone !== "string" || !phone.trim() || phone.length > 32
    || typeof password !== "string" || password.length < 12 || password.length > 128) {
    return { error: "شمارهٔ همراه و رمز عبور را بررسی کنید." };
  }

  const details = readCoachApplication(form);
  if (!details) return { error: "اطلاعات مربی‌گری را بررسی کنید." };
  const credentials = { phone: phone.trim(), password };
  const status = complete
    ? await updatePendingApplication(credentials, details)
    : (await apiRequest(staffEndpoints.directory["coach-applications"], {
      method: "POST", body: { ...credentials, details },
    })).status;

  if (status === 204) redirect("/admin/login?applied=1");
  if (status === 429) return { error: "تعداد تلاش‌ها زیاد است. کمی بعد دوباره تلاش کنید." };
  if (status >= 500) return { error: "سرویس ثبت درخواست در دسترس نیست. دوباره تلاش کنید." };
  if (complete && status === 401) return { error: "شمارهٔ همراه یا رمز عبور را بررسی کنید." };
  if (complete && status === 403) return { error: "برای این حساب درخواست مربی‌گری در انتظار بررسی پیدا نشد." };
  return { error: "ثبت درخواست انجام نشد. اطلاعات واردشده را بررسی کنید." };
}
