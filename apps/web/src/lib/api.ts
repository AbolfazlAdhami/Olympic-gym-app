import axios from "axios";
import { isRecord } from "@/utils";

const defaultApiBaseUrl = "http://127.0.0.1:3001/api/v1";

const client = axios.create({
  adapter: "http",
  allowAbsoluteUrls: false,
  maxRedirects: 0,
  proxy: false,
  timeout: 5000,
  validateStatus: () => true,
  headers: { Accept: "application/json" },
});

type ApiRequestOptions = { method?: "GET" | "POST" | "PUT"; token?: string; body?: unknown; timeout?: number };
type ApiResponse = { status: number; data: unknown };

export async function apiRequest(path: string, options: ApiRequestOptions = {}): Promise<ApiResponse> {
  const { method = "GET", token, body, timeout } = options;
  try {
    const response = await client.request<unknown>({
      baseURL: process.env.OLYMPIC_API_BASE_URL?.trim() || defaultApiBaseUrl,
      url: path,
      method,
      timeout,
      signal: AbortSignal.timeout(timeout ?? 5000),
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      data: body,
    });
    const { status, data: envelope } = response;
    if (status >= 300 && status < 400) return { status: 503, data: null };
    if (status < 200 || status >= 300 || status === 204) return { status, data: null };
    return { status, data: isRecord(envelope) && envelope.success === true ? envelope.data : null };
  } catch (error) {
    if (!axios.isAxiosError(error)) throw error;
    return { status: 503, data: null };
  }
}
