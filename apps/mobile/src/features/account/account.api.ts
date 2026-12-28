import * as SecureStore from "expo-secure-store";
import { apiBaseUrl } from "../../lib/apiBase";
import { accountDebug, accountResponseDiagnostics } from "./account.debug";
import { AccountNetworkError } from "./account-errors";

const ACCESS_KEY = "olympic.accessToken";
const REFRESH_KEY = "olympic.refreshToken";

export interface AccountUser {
  id: string;
  phoneE164: string;
  phoneVerifiedAt: string | null;
}

interface Tokens { accessToken: string; refreshToken: string; expiresIn: number }
interface AuthResult extends Tokens { user: AccountUser }
export interface ProfileInput {
  name: string;
  age: number;
  heightCm: number;
  weightKg?: number | null;
  experience: "beginner" | "intermediate" | "advanced";
  goal: "muscle_gain" | "fat_loss" | "strength" | "general_fitness";
}
export interface AccountProfile extends ProfileInput { userId: string }

class ApiError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

async function request<T>(path: string, method: string, body?: unknown, accessToken?: string): Promise<T> {
  const trace = path.startsWith("/auth/") || path === "/users/me";
  let stage = "api_config";
  let response: Response;
  let envelope: unknown;

  try {
    const base = apiBaseUrl();
    const target = /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(base) ? "loopback"
      : /^https?:\/\/10\.0\.2\.2(?::\d+)?$/.test(base) ? "android_emulator" : "configured_host";
    if (trace) accountDebug("request.started", { path, method, target });
    stage = "network";
    response = await fetch(`${base}/api/v1${path}`, {
      method,
      headers: { ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    if (trace) accountDebug("request.response", { path, status: response.status });
    if (response.status === 204) return undefined as T;
    stage = "response_json";
    envelope = await response.json();
  } catch (error) {
    if (trace) accountDebug("request.failed", { path, stage });
    if (trace && stage === "network") throw new AccountNetworkError();
    throw error;
  }

  if (!response.ok) {
    if (trace && typeof __DEV__ !== "undefined" && __DEV__) {
      accountDebug("request.rejected", { path, status: response.status, ...accountResponseDiagnostics(envelope) });
    }
    throw new ApiError(response.status, response.status === 401 ? "نشست منقضی شده یا اطلاعات ورود درست نیست." : "ارتباط با حساب انجام نشد. دوباره تلاش کنید.");
  }
  if (typeof envelope !== "object" || envelope === null || !("success" in envelope) || envelope.success !== true || !("data" in envelope)) {
    if (trace) accountDebug("request.failed", { path, stage: "response_envelope" });
    throw new Error("پاسخ سرور نامعتبر است.");
  }
  return envelope.data as T;
}

async function saveTokens(tokens: Tokens): Promise<void> {
  await SecureStore.setItemAsync(REFRESH_KEY, tokens.refreshToken);
  await SecureStore.setItemAsync(ACCESS_KEY, tokens.accessToken);
}

async function clearTokens(): Promise<void> {
  await SecureStore.deleteItemAsync(ACCESS_KEY);
  await SecureStore.deleteItemAsync(REFRESH_KEY);
}

export async function authenticate(mode: "signup" | "login", phone: string, password: string): Promise<AccountUser> {
  const result = await request<AuthResult>(`/auth/${mode}`, "POST", { phone, password });
  accountDebug("session.save_started", { mode });
  try {
    await saveTokens(result);
  } catch (error) {
    accountDebug("session.save_failed", { mode });
    throw error;
  }
  accountDebug("session.saved", { mode });
  return result.user;
}

export async function authenticatedRequest<T>(path: string, method: string, body?: unknown): Promise<T> {
  const account = await currentAccount();
  const accessToken = await SecureStore.getItemAsync(ACCESS_KEY);
  if (!account || !accessToken) throw new Error("برای ادامه دوباره وارد حساب شوید.");
  return request<T>(path, method, body, accessToken);
}

export async function requestPhoneVerification(): Promise<void> {
  await authenticatedRequest("/auth/verification/request", "POST");
}

export function confirmPhoneVerification(code: string): Promise<AccountUser> {
  return authenticatedRequest<AccountUser>("/auth/verification/confirm", "POST", { code });
}

export function loadAccountProfile(): Promise<AccountProfile | null> {
  return authenticatedRequest<AccountProfile | null>("/users/me/profile", "GET");
}

export function saveAccountProfile(profile: ProfileInput): Promise<AccountProfile> {
  return authenticatedRequest<AccountProfile>("/users/me/profile", "PUT", profile);
}

export async function currentAccount(): Promise<AccountUser | null> {
  let accessToken = await SecureStore.getItemAsync(ACCESS_KEY);
  try {
    if (!accessToken) throw new ApiError(401, "Access token missing");
    return await request<AccountUser>("/users/me", "GET", undefined, accessToken);
  } catch (error: unknown) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error;
    const refreshToken = await SecureStore.getItemAsync(REFRESH_KEY);
    if (!refreshToken) { await clearTokens(); return null; }
    let tokens: Tokens;
    try { tokens = await request<Tokens>("/auth/refresh", "POST", { refreshToken }); }
    catch (refreshError: unknown) {
      if (refreshError instanceof ApiError && refreshError.status === 401) { await clearTokens(); return null; }
      throw refreshError;
    }
    await saveTokens(tokens);
    accessToken = tokens.accessToken;
    return request<AccountUser>("/users/me", "GET", undefined, accessToken);
  }
}

export async function signOut(): Promise<void> {
  const refreshToken = await SecureStore.getItemAsync(REFRESH_KEY);
  if (refreshToken) {
    try { await request<void>("/auth/logout", "POST", { refreshToken }); }
    catch { /* Local logout still proceeds when the API is offline. */ }
    finally { await clearTokens(); }
  } else {
    await clearTokens();
  }
}
