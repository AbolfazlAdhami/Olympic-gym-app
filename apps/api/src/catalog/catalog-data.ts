import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export interface CatalogExercise {
  id: string;
  name: string;
  category: string;
  body_part: string;
  equipment: string;
  instructions: string[];
  muscle_group: string;
  secondary_muscles: string[];
  target: string;
  media_id: string;
  image: string;
  gif_url: string;
  created_at: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isNonEmptyString);
}

export function parseCatalog(value: unknown): CatalogExercise[] {
  if (!Array.isArray(value) || value.length === 0) throw new Error("Catalog must be a non-empty array");
  const ids = new Set<string>();

  return value.map((item: unknown) => {
    if (
      !isRecord(item) ||
      !isNonEmptyString(item.id) ||
      !/^[0-9]{4}$/.test(item.id) ||
      ids.has(item.id) ||
      !isNonEmptyString(item.name) ||
      !isNonEmptyString(item.category) ||
      !isNonEmptyString(item.body_part) ||
      !isNonEmptyString(item.equipment) ||
      !isStringArray(item.instructions) ||
      item.instructions.length === 0 ||
      !isNonEmptyString(item.muscle_group) ||
      !isStringArray(item.secondary_muscles) ||
      !isNonEmptyString(item.target) ||
      !isNonEmptyString(item.media_id) ||
      !isNonEmptyString(item.image) ||
      !/^images\/[^/]+\.(?:jpe?g|png)$/i.test(item.image) ||
      item.image.includes("..") ||
      !isNonEmptyString(item.gif_url) ||
      !/^videos\/[^/]+\.gif$/i.test(item.gif_url) ||
      item.gif_url.includes("..") ||
      !isNonEmptyString(item.created_at) ||
      Number.isNaN(Date.parse(item.created_at))
    ) {
      throw new Error("Catalog contains an invalid or duplicate exercise");
    }
    ids.add(item.id);
    return item as unknown as CatalogExercise;
  });
}

export function loadCatalog(filePath: string): { exercises: CatalogExercise[]; checksum: string } {
  const bytes = readFileSync(filePath);
  const parsed: unknown = JSON.parse(bytes.toString("utf8"));
  return { exercises: parseCatalog(parsed), checksum: createHash("sha256").update(bytes).digest("hex") };
}

export function defaultCatalogPath(): string {
  return resolve(fileURLToPath(new URL(".", import.meta.url)), "../../../../data/exercises.fa.json");
}
