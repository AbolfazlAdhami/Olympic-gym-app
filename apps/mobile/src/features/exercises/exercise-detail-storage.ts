import { File, Paths } from "expo-file-system";
import { Platform } from "react-native";
import { apiBaseUrl } from "../../lib/apiBase";
import { createExerciseDetailCache } from "./exercise-detail-cache";

const CACHE_KEY = "olympic-exercise-details-v1";

export const exerciseDetailCache = createExerciseDetailCache(
  {
    read() {
      if (Platform.OS === "web") return globalThis.localStorage.getItem(CACHE_KEY);
      const file = new File(Paths.cache, `${CACHE_KEY}.json`);
      return file.exists ? file.textSync() : null;
    },
    write(value) {
      if (Platform.OS === "web") {
        globalThis.localStorage.setItem(CACHE_KEY, value);
        return;
      }
      const file = new File(Paths.cache, `${CACHE_KEY}.json`);
      if (!file.exists) file.create();
      file.write(value);
    },
  },
  apiBaseUrl,
);
