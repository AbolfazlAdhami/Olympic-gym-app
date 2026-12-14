import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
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
  async function proceed(path: "/login" | "/register") {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await SecureStore.setItemAsync("olympic.onboarded", "1");
      router.replace(path);
    } catch {
      setError("آماده‌سازی برنامه انجام نشد؛ دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <Ionicons name="barbell" size={23} color={theme.colors.onPrimary} />
          </View>
          <Text style={styles.brand}>
            OLYMPIC<Text style={styles.brandDot}>.</Text>
          </Text>
        </View>
        <View style={styles.hero}>
          <View style={styles.heroGlow} />
          <View style={styles.heroRing} />
          <View style={styles.heroIcon}>
            <Ionicons name="barbell-outline" size={96} color={theme.colors.primary} />
          </View>
          <View style={styles.heroCaption}>
            <Ionicons name="flash" size={15} color={theme.colors.primary} />
            <Text style={styles.heroCaptionText}>قدرت از یک حرکت شروع می‌شود</Text>
          </View>
        </View>
        <View style={styles.intro}>
          <Text style={styles.eyebrow}>همراه تمرین تو</Text>
          <Text style={styles.title}>
            بدنت را بساز.{"\n"}
            <Text style={styles.accent}>با برنامه جلو برو.</Text>
          </Text>
          <Text style={styles.description}>حرکت‌های بدنسازی با راهنمای فارسی، همیشه دم دستت. حساب بساز تا مسیر تمرینت را شخصی‌سازی کنی.</Text>
        </View>
        <View style={styles.features}>
          <View style={styles.feature}>
            <Ionicons name="fitness-outline" size={20} color={theme.colors.primary} />
            <Text style={styles.featureText}>کتابخانهٔ تمرین</Text>
          </View>
          <View style={styles.feature}>
            <Ionicons name="person-outline" size={20} color={theme.colors.primary} />
            <Text style={styles.featureText}>پروفایل شخصی</Text>
          </View>
        </View>
        <View style={styles.actions}>
          <Button disabled={busy} loading={busy} onPress={() => void proceed("/register")}>
            شروع کن · ساخت حساب
          </Button>
          <Button variant="outline" disabled={busy} onPress={() => void proceed("/login")}>
            قبلاً حساب ساخته‌ام
          </Button>
          {error ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {error}
            </Text>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: theme.colors.background },
    content: { flexGrow: 1, padding: 24, paddingBottom: 36, gap: 24, justifyContent: "space-between" },
    brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
    brandMark: { width: 38, height: 38, borderRadius: 12, backgroundColor: theme.colors.primary, alignItems: "center", justifyContent: "center" },
    brand: { color: theme.colors.text, fontFamily: "Vazirmatn_700Bold", fontSize: 19, letterSpacing: 2 },
    brandDot: { color: theme.colors.primary },
    hero: { height: 250, overflow: "hidden", borderRadius: 32, backgroundColor: theme.colors.surfaceRaised, alignItems: "center", justifyContent: "center" },
    heroGlow: { position: "absolute", width: 210, height: 210, borderRadius: 105, backgroundColor: theme.colors.primaryMuted, right: -35, top: -90 },
    heroRing: { position: "absolute", width: 240, height: 240, borderRadius: 120, borderWidth: 1, borderColor: theme.colors.border, left: -65, bottom: -125 },
    heroIcon: { width: 160, height: 160, borderRadius: 80, backgroundColor: theme.colors.surface, alignItems: "center", justifyContent: "center", transform: [{ rotate: "-18deg" }] },
    heroCaption: { position: "absolute", bottom: 18, right: 18, flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: theme.colors.surface, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 7 },
    heroCaptionText: { color: theme.colors.text, fontFamily: "Vazirmatn_500Medium", fontSize: 11 },
    intro: { gap: 10 },
    eyebrow: { color: theme.colors.primaryText, fontFamily: "Vazirmatn_700Bold", textAlign: "right", fontSize: 12, letterSpacing: 1 },
    title: { color: theme.colors.text, fontFamily: "Vazirmatn_700Bold", fontSize: 31, lineHeight: 48, textAlign: "right" },
    accent: { color: theme.colors.primaryText },
    description: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_400Regular", textAlign: "right", lineHeight: 27 },
    features: { flexDirection: "row", gap: 10 },
    feature: {
      flex: 1,
      minHeight: 52,
      flexDirection: "row",
      gap: 8,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 15,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    featureText: { color: theme.colors.text, fontSize: 11, fontFamily: "Vazirmatn_500Medium" },
    actions: { gap: 11 },
    error: { color: theme.colors.danger, textAlign: "right" },
  });
