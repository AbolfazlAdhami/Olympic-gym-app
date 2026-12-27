import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiUrl, isRecord } from "./api";

const accessCookie = "olympic_staff_access";
const refreshCookie = "olympic_staff_refresh";
const isRole = (role: unknown): role is "admin" | "coach" => role === "admin" || role === "coach";
const isToken = (token: unknown): token is string =>
  typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token);

export async function staffRequest(path: string, method: "GET" | "POST" = "GET", body?: unknown) {
  const cookieStore = await cookies();
  const token = cookieStore.get(accessCookie)?.value;
  try {
    const response = await fetch(apiUrl(path), {
      method, cache: "no-store", signal: AbortSignal.timeout(5000), redirect: "error",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!response.ok || response.status === 204) return { status: response.status, data: null };
    const envelope: unknown = await response.json();
    return { status: response.status, data: isRecord(envelope) && envelope.success === true ? envelope.data : null };
  } catch {
    return { status: 503, data: null };
  }
}

export async function setStaffSession(data: unknown) {
  if (!isRecord(data) || !isRole(data.role) || !isToken(data.accessToken) || !isToken(data.refreshToken)
    || typeof data.expiresIn !== "number" || !Number.isInteger(data.expiresIn) || data.expiresIn < 1 || data.expiresIn > 1800) return null;
  const store = await cookies();
  const options = { path: "/admin", sameSite: "lax" as const, httpOnly: true, secure: process.env.NODE_ENV === "production", maxAge: data.expiresIn };
  store.set(accessCookie, data.accessToken, options);
  store.set(refreshCookie, data.refreshToken, options);
  return data.role;
}

export async function clearStaffSession() {
  const store = await cookies();
  const refreshToken = store.get(refreshCookie)?.value;
  if (refreshToken) await staffRequest("auth/logout", "POST", { refreshToken });
  for (const name of [accessCookie, refreshCookie]) {
    store.set(name, "", { path: "/admin", maxAge: 0, sameSite: "lax", httpOnly: true, secure: process.env.NODE_ENV === "production" });
  }
}

export async function requireStaff(adminOnly = false) {
  if (!(await cookies()).has(accessCookie)) redirect("/admin/login");
  const { status, data } = await staffRequest("staff/me");
  if (status === 401 || status === 403) redirect("/admin/login");
  if (!isRecord(data) || !isRole(data.role)) throw new Error("Staff API unavailable");
  if (adminOnly && data.role !== "admin") redirect("/admin/coach");
  return data.role;
}

export type ProgramSummary = { id: string; title: string; createdAt: string };
export type ProgramExercise = { exerciseId: string; name: string; day: number; sets: number; reps: number };

export function isProgramSummary(value: unknown): value is ProgramSummary {
  return isRecord(value) && typeof value.id === "string" && typeof value.title === "string"
    && typeof value.createdAt === "string";
}

export function isProgramExercise(value: unknown): value is ProgramExercise {
  return isRecord(value) && typeof value.exerciseId === "string" && typeof value.name === "string"
    && typeof value.day === "number" && typeof value.sets === "number" && typeof value.reps === "number";
}
