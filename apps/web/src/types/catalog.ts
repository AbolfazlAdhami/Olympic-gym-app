export type CatalogRelease = {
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

export type ExercisePage = {
  items: Exercise[];
  total: number;
};
