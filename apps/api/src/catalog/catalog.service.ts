import { Injectable, NotFoundException } from "@nestjs/common";
import { resolve } from "node:path";
import { exerciseSearchTerms, matchesExerciseSearch } from "@gym-app/shared";
import { defaultCatalogPath, loadCatalog, type CatalogExercise } from "./catalog-data.js";

const DEFAULT_RELEASE = "2fe3f1bc79664e748cc1f8247e312a17900883c1";
const DEFAULT_MEDIA_BASE = `https://raw.githubusercontent.com/AbolfazlAdhami/Olympic-gym-app/${DEFAULT_RELEASE}/media`;
const RELATED_EXERCISE_LIMIT = 6;

function summarizeExercise(item: CatalogExercise) {
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    body_part: item.body_part,
    equipment: item.equipment,
    muscle_group: item.muscle_group,
    target: item.target,
    image: item.image,
    gif_url: item.gif_url,
  };
}

function relationship(source: CatalogExercise, candidate: CatalogExercise): number {
  if (candidate.target === source.target) return 3;
  if (candidate.muscle_group === source.muscle_group) return 2;
  return candidate.body_part === source.body_part ? 1 : 0;
}

@Injectable()
export class CatalogService {
  private readonly catalog: CatalogExercise[];
  private readonly byId: ReadonlyMap<string, CatalogExercise>;
  private readonly checksum: string;
  private readonly releaseId: string;
  private readonly mediaBaseUrl: string;

  constructor() {
    const path = process.env.CATALOG_FILE ? resolve(process.cwd(), process.env.CATALOG_FILE) : defaultCatalogPath();
    const loaded = loadCatalog(path);
    this.catalog = loaded.exercises;
    this.byId = new Map(this.catalog.map((item) => [item.id, item]));
    this.checksum = loaded.checksum;
    this.releaseId = process.env.CATALOG_RELEASE ?? DEFAULT_RELEASE;
    this.mediaBaseUrl = (process.env.EXERCISE_MEDIA_BASE_URL ?? DEFAULT_MEDIA_BASE).replace(/\/+$/, "");
    if (!/^[a-f0-9]{40}$/.test(this.releaseId) || !this.mediaBaseUrl.startsWith("https://")) {
      throw new Error("Invalid catalog release or media base URL");
    }
  }

  release() {
    return {
      releaseId: this.releaseId,
      schemaVersion: 1,
      count: this.catalog.length,
      sha256: this.checksum,
      mediaBaseUrl: this.mediaBaseUrl,
    };
  }

  list(options: { offset: number; limit: number; search?: string; category?: string; equipment?: string }) {
    const terms = exerciseSearchTerms(options.search ?? "");
    const filtered = this.catalog.filter(
      (item) => (!options.category || item.category === options.category)
        && (!options.equipment || item.equipment === options.equipment)
        && matchesExerciseSearch(item, terms),
    );
    const items = filtered.slice(options.offset, options.offset + options.limit).map(summarizeExercise);
    return { items, total: filtered.length, offset: options.offset, limit: options.limit, releaseId: this.releaseId };
  }

  get(id: string): CatalogExercise {
    const exercise = this.byId.get(id);
    if (!exercise) throw new NotFoundException("Exercise not found");
    return exercise;
  }

  related(id: string) {
    const source = this.get(id);
    const candidates = this.catalog
      .filter((item) => item.id !== id)
      .map((item) => ({
        item,
        relationship: relationship(source, item),
        sameEquipment: Number(item.equipment === source.equipment),
      }))
      .filter((candidate) => candidate.relationship > 0);

    return candidates
      .sort((a, b) => b.relationship - a.relationship || b.sameEquipment - a.sameEquipment || a.item.id.localeCompare(b.item.id))
      .slice(0, RELATED_EXERCISE_LIMIT)
      .map(({ item }) => summarizeExercise(item));
  }
}
