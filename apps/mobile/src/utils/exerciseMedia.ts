/** Commit-pinned test host. Override with a public HTTPS base URL for each release. */
const DEFAULT_MEDIA_BASE_URL = "https://raw.githubusercontent.com/AbolfazlAdhami/Olympic-gym-app/2fe3f1bc79664e748cc1f8247e312a17900883c1/media";

const mediaBaseUrl = (process.env.EXPO_PUBLIC_EXERCISE_MEDIA_BASE_URL ?? DEFAULT_MEDIA_BASE_URL).replace(/\/+$/, "");

/** Resolves dataset-relative paths without allowing arbitrary hosts or traversal. */
export function resolveExerciseMediaAsset(path: string): string | null {
  const normalizedPath = path
    .trim()
    .replace(/\\/g, "/")
    .replace(/^\.\/+/, "");
  const match = /^(images\/[^/]+\.(?:jpe?g|png)|videos\/[^/]+\.gif)$/i.exec(normalizedPath);

  if (!match || normalizedPath.includes("..") || !mediaBaseUrl.startsWith("https://")) return null;
  return `${mediaBaseUrl}/${match[1]}`;
}
