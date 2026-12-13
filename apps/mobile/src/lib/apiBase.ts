export function apiBaseUrl(): string {
  const base = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
  if (!base || (!base.startsWith("https://") && !(__DEV__ && /^http:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?$/.test(base)))) {
    throw new Error("API address is not configured for this device");
  }
  return base;
}
