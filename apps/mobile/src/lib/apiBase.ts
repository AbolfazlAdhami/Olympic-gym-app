export function apiBaseUrl(): string {
  const base = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
  const localDev = /^http:\/\/(?:localhost|127\.0\.0\.1|10\.0\.2\.2|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})(?::\d{1,5})?$/.test(base ?? "");
  if (!base || (!/^https:\/\/[^/]+$/.test(base) && !(__DEV__ && localDev))) {
    throw new Error("آدرس API تنظیم نشده است. EXPO_PUBLIC_API_BASE_URL را در apps/mobile/.env قرار بده و Expo را دوباره اجرا کن.");
  }
  return base;
}
