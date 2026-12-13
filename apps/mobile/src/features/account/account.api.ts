import * as SecureStore from "expo-secure-store";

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
  experience: "beginner" | "intermediate" | "advanced";
  goal: "muscle_gain" | "fat_loss" | "strength" | "general_fitness";
}
export interface AccountProfile extends ProfileInput { userId: string }

class ApiError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

function apiBase(): string {
  const base = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
  if (!base || (!base.startsWith("https://") && !(__DEV__ && /^http:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?$/.test(base)))) {
    throw new Error("API address is not configured for this device");
  }
  return base;
}

async function request<T>(path: string, method: string, body?: unknown, accessToken?: string): Promise<T> {
  const response = await fetch(`${apiBase()}/api/v1${path}`, {
    method,
    headers: { ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (response.status === 204) return undefined as T;
  const envelope: unknown = await response.json();
  if (!response.ok) throw new ApiError(response.status, response.status === 401 ? "نشست منقضی شده یا اطلاعات ورود درست نیست." : "ارتباط با حساب انجام نشد. دوباره تلاش کنید.");
  if (typeof envelope !== "object" || envelope === null || !("success" in envelope) || envelope.success !== true || !("data" in envelope)) {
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
  await saveTokens(result);
  return result.user;
}

async function authenticatedRequest<T>(path: string, method: string, body?: unknown): Promise<T> {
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
  if (!accessToken) return null;
  try {
    return await request<AccountUser>("/users/me", "GET", undefined, accessToken);
  } catch (error: unknown) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error;
    const refreshToken = await SecureStore.getItemAsync(REFRESH_KEY);
    if (!refreshToken) return null;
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
