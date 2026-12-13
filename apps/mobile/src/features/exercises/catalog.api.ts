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
  id: string; name: string; category: ExerciseCategory; body_part: BodyPart;
  equipment: Equipment; muscle_group: MuscleGroup; target: Target;
  image: string; gif_url: string;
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

export interface CatalogRelease { count: number; mediaBaseUrl: string }

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${apiBaseUrl()}/api/v1/catalog${path}`);
  if (!response.ok) throw new Error("کاتالوگ تمرین‌ها بارگذاری نشد.");
  const envelope: unknown = await response.json();
  if (typeof envelope !== "object" || envelope === null || !("success" in envelope) || envelope.success !== true || !("data" in envelope)) {
    throw new Error("پاسخ کاتالوگ نامعتبر است.");
  }
  return envelope.data as T;
}

function mapItem(item: ApiListItem): CatalogListItem {
  return {
    id: item.id, name: item.name, category: item.category,
    bodyPart: item.body_part, equipment: item.equipment,
    muscleGroup: item.muscle_group, target: item.target,
    image: item.image, gifUrl: item.gif_url,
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
  if (!/^[0-9]{4}$/.test(id)) throw new Error("شناسهٔ تمرین نامعتبر است.");
  const exercise = await get<ApiExercise>(`/exercises/${id}`);
  return { ...mapItem(exercise), instructions: exercise.instructions, secondaryMuscles: exercise.secondary_muscles };
}
