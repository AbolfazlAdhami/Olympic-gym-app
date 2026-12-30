import { apiUrl, isRecord } from "@/lib/api";
import { catalogEndpoints } from "@endpoints";

export const pageSize = 12;

type CatalogRelease = {
  releaseId: string;
  schemaVersion: number;
  count: number;
  sha256: string;
};

export type Exercise = {
  id: string;
  name: string;
  body_part: string;
  equipment: string;
};

type ExercisePage = {
  items: Exercise[];
  total: number;
};

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function isRelease(value: unknown): value is CatalogRelease {
  return (
    isRecord(value) &&
    typeof value.releaseId === "string" &&
    /^[a-f0-9]{40}$/.test(value.releaseId) &&
    isCount(value.schemaVersion) &&
    isCount(value.count) &&
    typeof value.sha256 === "string" &&
    /^[a-f0-9]{64}$/.test(value.sha256)
  );
}

function isExercise(value: unknown): value is Exercise {
  return isRecord(value) && typeof value.id === "string" && /^[0-9]{4}$/.test(value.id) && typeof value.name === "string" && typeof value.body_part === "string" && typeof value.equipment === "string";
}

function isExercisePage(value: unknown): value is ExercisePage {
  return isRecord(value) && Array.isArray(value.items) && value.items.length <= pageSize && value.items.every(isExercise) && isCount(value.total);
}

async function getCatalogData<T>(path: string, isValid: (value: unknown) => value is T, request: typeof fetch): Promise<T | null> {
  try {
    const response = await request(apiUrl(path), {
      cache: "no-store",
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return null;

    const envelope: unknown = await response.json();
    if (!isRecord(envelope) || envelope.success !== true || !isValid(envelope.data)) return null;

    return envelope.data;
  } catch {
    return null;
  }
}

export function readCatalogFilters(params: { q?: string | string[]; page?: string | string[] }) {
  const search = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const requestedPage = typeof params.page === "string" && /^[1-9][0-9]*$/.test(params.page) ? Number(params.page) : 1;
  const maxPage = Math.floor(100_000 / pageSize) + 1;
  const page = Math.min(requestedPage, maxPage);

  return { search, page };
}

export function readCatalogExercises(search: string, page: number, request: typeof fetch = fetch) {
  const params = new URLSearchParams({
    limit: String(pageSize),
    offset: String((page - 1) * pageSize),
  });
  if (search) params.set("search", search);

  return getCatalogData(`${catalogEndpoints.exercises}?${params}`, isExercisePage, request);
}

export function readCatalog(search: string, page: number, request: typeof fetch = fetch) {
  return Promise.all([getCatalogData(catalogEndpoints.release, isRelease, request), readCatalogExercises(search, page, request)]);
}
