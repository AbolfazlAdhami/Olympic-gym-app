import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { loadCatalogRelease } from "../../features/exercises/catalog.api";
import { useThemedStyles, type AppTheme } from "../../styles/useThemedStyles";

export default function HomeScreen() {
  const [theme, styles] = useThemedStyles(createStyles);
  const router = useRouter();
  const [count, setCount] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setError(false);
    void loadCatalogRelease()
      .then((release) => { if (active) setCount(release.count); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [reloadKey]);

  return (
    <SafeAreaView edges={["top"]} style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.brandRow}>
          <Image accessibilityLabel="نشان OLYMPIC" source={require("../../../assets/branding/app-icon.png")} style={styles.logo} />
          <Text style={styles.brand}>OLYMPIC</Text>
        </View>
        <View style={styles.panel}>
          <View style={styles.heroGlow} />
          <View style={styles.iconBubble}><Ionicons color={theme.colors.primary} name="barbell-outline" size={40} /></View>
          <Text style={styles.eyebrow}>امروز وقت حرکت است</Text>
          <Text style={styles.title}>قوی‌تر از{"\n"}دیروز شروع کن.</Text>
          <Text style={styles.description}>حرکت‌های بدنسازی، راهنمای اجرا و عضلات درگیر در یک جا.</Text>
          <Pressable accessibilityRole="button" onPress={() => router.navigate("/(tabs)/exercises")} style={styles.button}>
            <Text style={styles.buttonText}>کشف حرکت‌ها  ←</Text>
          </Pressable>
        </View>
        <View style={styles.statPanel}>
          <View style={styles.statIcon}><Ionicons name="fitness" size={20} color={theme.colors.primary} /></View>
          <Text style={styles.statLabel}>حرکت در کتابخانهٔ تمرین</Text>
          {error ? (
            <Pressable accessibilityRole="button" onPress={() => setReloadKey((value) => value + 1)}>
              <Text style={styles.link}>بارگذاری نشد؛ تلاش دوباره</Text>
            </Pressable>
          ) : count === null ? <ActivityIndicator color={theme.colors.primary} /> : <Text style={styles.statValue}>{count.toLocaleString("fa-IR")}</Text>}
        </View>
        <View style={styles.noteRow}><Ionicons name="cloud-download-outline" color={theme.colors.textSubtle} size={17} /><Text style={styles.note}>برای اولین بارگذاری تمرین‌ها به اینترنت نیاز است.</Text></View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.xl, gap: theme.spacing.xl, paddingBottom: 44 },
  brandRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm },
  logo: { width: 42, height: 42, borderRadius: theme.radius.md },
  brand: { color: theme.colors.primaryText, fontFamily: "Vazirmatn_700Bold", letterSpacing: 3 },
  panel: { padding: 26, gap: 18, borderRadius: 30, backgroundColor: theme.colors.surfaceRaised, overflow: "hidden" },
  heroGlow: { position: "absolute", width: 200, height: 200, borderRadius: 100, backgroundColor: theme.colors.primaryMuted, left: -90, top: -100 },
  iconBubble: { width: 75, height: 75, borderRadius: 23, backgroundColor: theme.colors.surface, alignItems: "center", justifyContent: "center" },
  eyebrow: { color: theme.colors.primaryText, fontFamily: "Vazirmatn_700Bold", textAlign: "right", fontSize: 12 },
  title: { color: theme.colors.text, fontSize: 32, lineHeight: 48, fontFamily: "Vazirmatn_700Bold", textAlign: "right" },
  description: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_400Regular", textAlign: "right", lineHeight: 27 },
  button: { minHeight: 54, alignItems: "center", justifyContent: "center", borderRadius: 16, backgroundColor: theme.colors.primary },
  buttonText: { color: theme.colors.onPrimary, fontFamily: "Vazirmatn_700Bold" },
  statPanel: { padding: theme.spacing.xl, gap: theme.spacing.sm, borderRadius: 24, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface },
  statIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: theme.colors.primaryMuted, alignItems: "center", justifyContent: "center" },
  statLabel: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_500Medium", textAlign: "right" },
  statValue: { color: theme.colors.text, fontSize: theme.typography.display.fontSize, fontFamily: "Vazirmatn_700Bold", textAlign: "right" },
  link: { color: theme.colors.primaryText, fontFamily: "Vazirmatn_500Medium", textAlign: "right" },
  noteRow: { flexDirection: "row", alignItems: "center", gap: 8, justifyContent: "center" },
  note: { color: theme.colors.textSubtle, fontFamily: "Vazirmatn_400Regular", textAlign: "right", fontSize: 11 },
});
