/** Resolves dataset-relative paths without allowing arbitrary hosts or traversal. */
export function resolveExerciseMediaAsset(path: string, baseUrl: string): string | null {
  const normalizedPath = path
    .trim()
    .replace(/\\/g, "/")
    .replace(/^\.\/+/, "");
  const match = /^(images\/[^/]+\.(?:jpe?g|png)|videos\/[^/]+\.gif)$/i.exec(normalizedPath);

  const safeBase = baseUrl.replace(/\/+$/, "");
  if (!match || normalizedPath.includes("..") || !safeBase.startsWith("https://")) return null;
  return `${safeBase}/${match[1]}`;
}
