import { Injectable, NotFoundException } from "@nestjs/common";
import { resolve } from "node:path";
import { defaultCatalogPath, loadCatalog, type CatalogExercise } from "./catalog-data.js";

const DEFAULT_RELEASE = "2fe3f1bc79664e748cc1f8247e312a17900883c1";
const DEFAULT_MEDIA_BASE =
  `https://raw.githubusercontent.com/AbolfazlAdhami/Olympic-gym-app/${DEFAULT_RELEASE}/media`;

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
    this.byId = new Map(this.catalog.map(item => [item.id, item]));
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
    const search = options.search?.trim().toLocaleLowerCase();
    const filtered = this.catalog.filter(item =>
      (!search || item.name.toLocaleLowerCase().includes(search)) &&
      (!options.category || item.category === options.category) &&
      (!options.equipment || item.equipment === options.equipment));
    const items = filtered.slice(options.offset, options.offset + options.limit).map(item => ({
      id: item.id, name: item.name, category: item.category, body_part: item.body_part,
      equipment: item.equipment, muscle_group: item.muscle_group, target: item.target,
      image: item.image, gif_url: item.gif_url,
    }));
    return { items, total: filtered.length,
      offset: options.offset, limit: options.limit, releaseId: this.releaseId };
  }

  get(id: string): CatalogExercise {
    const exercise = this.byId.get(id);
    if (!exercise) throw new NotFoundException("Exercise not found");
    return exercise;
  }
}
