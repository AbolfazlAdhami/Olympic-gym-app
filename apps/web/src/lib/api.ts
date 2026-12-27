const defaultApiBaseUrl = "http://127.0.0.1:3000/api/v1";

export function apiUrl(path: string) {
  const base = process.env.OLYMPIC_API_BASE_URL?.trim() || defaultApiBaseUrl;
  return `${base.replace(/\/+$/, "")}/${path}`;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
