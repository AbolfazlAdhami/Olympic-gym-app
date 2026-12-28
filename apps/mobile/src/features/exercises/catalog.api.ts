import type { BodyPart, Equipment, ExerciseCategory, MuscleGroup, Target } from "@gym-app/shared";
import { apiBaseUrl } from "../../lib/apiBase";

export interface CatalogListItem {
  id: string;
  name: string;
  category: ExerciseCategory;
  bodyPart: BodyPart;
  equipment: Equipment;
  muscleGroup: MuscleGroup;
  target: Target;
  image: string;
  gifUrl: string;
}

export interface CatalogExercise extends CatalogListItem {
  instructions: string[];
  secondaryMuscles: string[];
}

interface ApiListItem {
  id: string;
  name: string;
  category: ExerciseCategory;
  body_part: BodyPart;
  equipment: Equipment;
  muscle_group: MuscleGroup;
  target: Target;
  image: string;
  gif_url: string;
}

interface ApiExercise extends ApiListItem {
  instructions: string[];
  secondary_muscles: string[];
}

export interface CatalogPage {
  items: CatalogListItem[];
  total: number;
  offset: number;
  limit: number;
}

export interface CatalogRelease {
  count: number;
  mediaBaseUrl: string;
}

export class CatalogUnavailableError extends Error {}

export class CatalogHttpError extends Error {
  constructor(readonly status: number) {
    super("کاتالوگ تمرین‌ها بارگذاری نشد.");
  }
}

export function isCatalogExerciseId(id: unknown): id is string {
  return typeof id === "string" && /^[0-9]{4}$/.test(id);
}

async function get<T>(path: string): Promise<T> {
  const url = `${apiBaseUrl()}/api/v1/catalog${path}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    let response: Response;
    try {
      response = await fetch(url, { signal: controller.signal });
    } catch (error) {
      throw new CatalogUnavailableError("ارتباط با کاتالوگ برقرار نشد.", { cause: error });
    }
    if (response.status >= 500) throw new CatalogUnavailableError("کاتالوگ موقتاً در دسترس نیست.");
    if (!response.ok) throw new CatalogHttpError(response.status);
    const envelope: unknown = await response.json();
    if (typeof envelope !== "object" || envelope === null || !("success" in envelope) || envelope.success !== true || !("data" in envelope)) {
      throw new Error("پاسخ کاتالوگ نامعتبر است.");
    }
    return envelope.data as T;
  } catch (error) {
    if (controller.signal.aborted) throw new CatalogUnavailableError("مهلت اتصال به کاتالوگ پایان یافت.", { cause: error });
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function mapItem(item: ApiListItem): CatalogListItem {
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    bodyPart: item.body_part,
    equipment: item.equipment,
    muscleGroup: item.muscle_group,
    target: item.target,
    image: item.image,
    gifUrl: item.gif_url,
  };
}

export function loadCatalogRelease(): Promise<CatalogRelease> {
  return get<CatalogRelease>("/release");
}

export async function listCatalogExercises(options: { offset?: number; limit?: number; search?: string; category?: string; equipment?: string } = {}): Promise<CatalogPage> {
  const params = new URLSearchParams();
  params.set("offset", String(options.offset ?? 0));
  params.set("limit", String(options.limit ?? 30));
  if (options.search) params.set("search", options.search);
  if (options.category) params.set("category", options.category);
  if (options.equipment) params.set("equipment", options.equipment);
  const page = await get<{ items: ApiListItem[]; total: number; offset: number; limit: number }>(`/exercises?${params}`);
  return { ...page, items: page.items.map(mapItem) };
}

export async function getCatalogExercise(id: string): Promise<CatalogExercise> {
  if (!isCatalogExerciseId(id)) throw new Error("شناسهٔ تمرین نامعتبر است.");
  const exercise = await get<ApiExercise>(`/exercises/${id}`);
  return { ...mapItem(exercise), instructions: exercise.instructions, secondaryMuscles: exercise.secondary_muscles };
}

export async function listRelatedExercises(source: Pick<CatalogListItem, "id" | "category" | "target" | "muscleGroup" | "equipment">): Promise<CatalogListItem[]> {
  if (!isCatalogExerciseId(source.id)) throw new Error("شناسهٔ تمرین نامعتبر است.");
  try {
    const items = await get<ApiListItem[]>(`/exercises/${source.id}/related`);
    return items.map(mapItem);
  } catch (error) {
    if (!(error instanceof CatalogHttpError) || error.status !== 404) throw error;
  }

  // Older API deployments expose the category list but lack the related route.
  const { items } = await listCatalogExercises({ category: source.category, limit: 100 });
  function rank(item: CatalogListItem): number {
    return 4 * Number(item.target === source.target)
      + 2 * Number(item.muscleGroup === source.muscleGroup)
      + Number(item.equipment === source.equipment);
  }
  return items
    .filter((item) => item.id !== source.id)
    .sort((a, b) => rank(b) - rank(a) || a.id.localeCompare(b.id))
    .slice(0, 6);
}
