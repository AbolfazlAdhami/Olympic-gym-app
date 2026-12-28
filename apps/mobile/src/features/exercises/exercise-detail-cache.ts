import { BODY_PARTS, EQUIPMENT_VALUES, EXERCISE_CATEGORIES, MUSCLE_GROUPS, TARGETS } from "@gym-app/shared";
import { CatalogHttpError, CatalogUnavailableError, getCatalogExercise, isCatalogExerciseId, loadCatalogRelease, type CatalogExercise } from "./catalog.api";

const MAX_EXERCISES = 20;

interface ExerciseDetailEntry {
  exercise: CatalogExercise;
  mediaBaseUrl: string;
}

interface DetailCacheStorage {
  read(): string | null;
  write(value: string): void;
}

function includes(values: readonly string[], value: unknown): boolean {
  return typeof value === "string" && values.includes(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isEntry(value: unknown): value is ExerciseDetailEntry {
  if (typeof value !== "object" || value === null || !("exercise" in value) || !("mediaBaseUrl" in value)) return false;
  const { exercise, mediaBaseUrl } = value;
  if (typeof mediaBaseUrl !== "string" || !/^https:\/\/[^/\s]+(?:\/[^\s]*)?$/.test(mediaBaseUrl)) return false;
  if (typeof exercise !== "object" || exercise === null) return false;
  const fields: Record<string, unknown> = { ...exercise };

  return (
    isCatalogExerciseId(fields.id) &&
    typeof fields.name === "string" &&
    includes(EXERCISE_CATEGORIES, fields.category) &&
    includes(BODY_PARTS, fields.bodyPart) &&
    includes(EQUIPMENT_VALUES, fields.equipment) &&
    includes(MUSCLE_GROUPS, fields.muscleGroup) &&
    includes(TARGETS, fields.target) &&
    typeof fields.image === "string" &&
    typeof fields.gifUrl === "string" &&
    isStringArray(fields.instructions) &&
    isStringArray(fields.secondaryMuscles)
  );
}

export function createExerciseDetailCache(storage: DetailCacheStorage, apiBase: () => string) {
  function read(): ExerciseDetailEntry[] {
    try {
      const source = storage.read();
      if (!source) return [];
      const value: unknown = JSON.parse(source);
      if (typeof value !== "object" || value === null || !("apiBase" in value) || value.apiBase !== apiBase() || !("entries" in value) || !Array.isArray(value.entries)) return [];
      return value.entries.filter(isEntry).slice(0, MAX_EXERCISES);
    } catch {
      return [];
    }
  }

  function write(entries: ExerciseDetailEntry[]): void {
    try {
      storage.write(JSON.stringify({ apiBase: apiBase(), entries: entries.slice(0, MAX_EXERCISES) }));
    } catch {
      // Catalog details remain usable when the device cannot write its cache.
    }
  }

  function remember(entry: ExerciseDetailEntry): void {
    write([entry, ...read().filter((item) => item.exercise.id !== entry.exercise.id)]);
  }

  return {
    recent: read,
    async load(id: string): Promise<ExerciseDetailEntry & { cached: boolean }> {
      if (!isCatalogExerciseId(id)) throw new Error("شناسهٔ تمرین نامعتبر است.");
      const [exercise, release] = await Promise.allSettled([getCatalogExercise(id), loadCatalogRelease()]);

      // A definitive detail error takes priority over a release request failure.
      const detailError: unknown = exercise.status === "rejected" ? exercise.reason : undefined;
      const releaseError: unknown = release.status === "rejected" ? release.reason : undefined;
      const errors = [detailError, releaseError].filter((error) => error !== undefined);
      if (exercise.status === "fulfilled" && release.status === "fulfilled") {
        const entry = { exercise: exercise.value, mediaBaseUrl: release.value.mediaBaseUrl };
        if (!isEntry(entry) || entry.exercise.id !== id) throw new Error("پاسخ کاتالوگ نامعتبر است.");
        remember(entry);
        return { ...entry, cached: false };
      }

      if (detailError instanceof CatalogHttpError && (detailError.status === 404 || detailError.status === 410)) {
        write(read().filter((item) => item.exercise.id !== id));
      }
      const definitiveError = errors.find((error) => !(error instanceof CatalogUnavailableError));
      if (!definitiveError) {
        const entry = read().find((item) => item.exercise.id === id);
        if (entry) {
          remember(entry);
          return { ...entry, cached: true };
        }
      }
      throw definitiveError ?? errors[0];
    },
  };
}
