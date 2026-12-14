import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import * as SecureStore from "expo-secure-store";
import { Redirect } from "expo-router";

export default function EntryScreen() {
  const [seen, setSeen] = useState<boolean | null>(null);
  useEffect(() => {
    let active = true;
    void SecureStore.getItemAsync("olympic.onboarded")
      .then((value) => { if (active) setSeen(value === "1"); })
      .catch(() => { if (active) setSeen(false); });
    return () => { active = false; };
  }, []);
  if (seen === null) return <View style={{ flex: 1, justifyContent: "center" }}><ActivityIndicator /></View>;
  return <Redirect href={seen ? "/(tabs)" : "/onboarding"} />;
}
