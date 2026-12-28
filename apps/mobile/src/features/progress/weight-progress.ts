import type { WeightEntry } from "@gym-app/shared";

export function weightTrend(entries: readonly WeightEntry[]) {
  if (entries.length < 2) return null;
  const ordered = [...entries].sort((a, b) => a.day.localeCompare(b.day));
  const first = ordered[0];
  const last = ordered[ordered.length - 1];
  const start = Date.parse(first.day);
  const days = Date.parse(last.day) - start;
  const weights = ordered.map((entry) => entry.weightKg);
  const min = Math.min(...weights);
  const max = Math.max(...weights);
  return {
    min, max, change: last.weightKg - first.weightKg,
    points: ordered.map(({ day, weightKg }) => ({
      day,
      x: days ? (Date.parse(day) - start) / days : 0.5,
      y: max === min ? 0.5 : (max - weightKg) / (max - min),
    })),
  };
}
