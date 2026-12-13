import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Ajv2020, type AnySchema } from "ajv/dist/2020.js";
import * as addFormatsModule from "ajv-formats";
import type { FormatsPlugin } from "ajv-formats";
import type { CatalogExercise } from "./catalog-data.js";

const schemaPath = fileURLToPath(new URL("../../../../data/exercises.fa.schema.json", import.meta.url));
const schema: unknown = JSON.parse(readFileSync(schemaPath, "utf8"));
if (typeof schema !== "object" || schema === null || Array.isArray(schema)) throw new Error("Exercise schema is invalid");
const ajv = new Ajv2020();
(addFormatsModule.default as unknown as FormatsPlugin)(ajv);
const validate = ajv.compile(schema as AnySchema);

/** Validate the published source before attempting any database writes. */
export function validateSeedCatalog(value: unknown): asserts value is CatalogExercise[] {
  if (!validate(value)) {
    const issue = validate.errors?.[0];
    throw new Error(`Exercise dataset schema mismatch at ${issue?.instancePath || "/"}: ${issue?.message ?? "invalid value"}`);
  }

  const ids = new Set<string>();
  const mediaIds = new Set<string>();
  for (const exercise of value as CatalogExercise[]) {
    if (ids.has(exercise.id) || mediaIds.has(exercise.media_id) ||
      !exercise.image.startsWith(`images/${exercise.id}-${exercise.media_id}.`) ||
      exercise.gif_url !== `videos/${exercise.id}-${exercise.media_id}.gif`) {
      throw new Error(`Exercise ${exercise.id} has a duplicate identity or mismatched media path`);
    }
    ids.add(exercise.id);
    mediaIds.add(exercise.media_id);
  }
}
