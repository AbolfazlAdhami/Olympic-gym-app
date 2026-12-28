import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import * as SecureStore from "expo-secure-store";
import { Redirect } from "expo-router";
import { canEnterApp } from "../features/account/account-access";
import { loadAccount } from "../features/account/account.slice";
import { HomeDashboard } from "../features/discover/home-dashboard";
import { useAppDispatch, useAppSelector } from "../store";

export default function EntryScreen() {
  const [seen, setSeen] = useState<boolean | null>(null);
  const account = useAppSelector((state) => state.account);
  const { status } = account;
  const dispatch = useAppDispatch();
  useEffect(() => {
    let active = true;
    void SecureStore.getItemAsync("olympic.onboarded")
      .then((value) => {
        if (active) setSeen(value === "1");
      })
      .catch(() => {
        if (active) setSeen(false);
      });
    return () => {
      active = false;
    };
  }, []);
  if (seen === null || status === "idle" || status === "loading")
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  if (status === "error")
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 16 }}>
        <Text>حساب بارگذاری نشد. اتصال اینترنت را بررسی کن.</Text>
        <Pressable accessibilityRole="button" onPress={() => void dispatch(loadAccount())}>
          <Text>تلاش دوباره</Text>
        </Pressable>
      </View>
    );
  if (canEnterApp(account)) return <Redirect href="/(tabs)" />;
  return seen ? <HomeDashboard signedIn={false} /> : <Redirect href="/onboarding" />;
}
