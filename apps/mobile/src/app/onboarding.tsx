import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../components/ui/button";
import { useThemedStyles, type AppTheme } from "../styles/useThemedStyles";

export default function OnboardingScreen() {
  const router = useRouter();
  const [theme, styles] = useThemedStyles(createStyles);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function proceed(path: "/login" | "/register" | "/(tabs)") {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await SecureStore.setItemAsync("olympic.onboarded", "1");
      router.replace(path);
    } catch {
      setError("آماده‌سازی برنامه انجام نشد؛ دوباره تلاش کنید.");
    } finally { setBusy(false); }
  }
  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.content}>
        <Text style={styles.brand}>OLYMPIC</Text>
        <Text style={styles.title}>تمرین را از همین‌جا شروع کن</Text>
        <Text style={styles.description}>حرکت‌ها و راهنمای فارسی را رایگان ببین. برای ثبت اطلاعات تمرین، حساب بساز و شماره‌ات را تأیید کن.</Text>
        <View style={styles.actions}>
          {busy ? <ActivityIndicator color={theme.colors.primary} /> : null}
          <Button disabled={busy} onPress={() => void proceed("/register")}>ساخت حساب</Button>
          <Button disabled={busy} onPress={() => void proceed("/login")}>ورود به حساب</Button>
          <Button disabled={busy} onPress={() => void proceed("/(tabs)")}>دیدن تمرین‌ها بدون حساب</Button>
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.colors.background },
  content: { flex: 1, justifyContent: "center", padding: theme.spacing.xl, gap: theme.spacing.xl },
  brand: { color: theme.colors.primaryText, fontFamily: "Vazirmatn_700Bold", fontSize: 20 },
  title: { color: theme.colors.text, fontFamily: "Vazirmatn_700Bold", fontSize: 30, textAlign: "right" },
  description: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_400Regular", textAlign: "right", lineHeight: 30 },
  actions: { gap: theme.spacing.md },
  error: { color: theme.colors.danger, textAlign: "right" },
});
