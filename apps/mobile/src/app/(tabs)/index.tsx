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
          <Image accessibilityLabel="نشان OLYMPIC" source={require("../../../assets/icon.png")} style={styles.logo} />
          <Text style={styles.brand}>OLYMPIC</Text>
        </View>
        <View style={styles.panel}>
          <Ionicons color={theme.colors.primary} name="barbell-outline" size={36} />
          <Text style={styles.title}>کتابخانهٔ تمرین فارسی</Text>
          <Text style={styles.description}>حرکت‌ها را پیدا کن و راهنمای اجرا و عضلات درگیر را ببین.</Text>
          <Pressable accessibilityRole="button" onPress={() => router.navigate("/(tabs)/exercises")} style={styles.button}>
            <Text style={styles.buttonText}>دیدن تمرین‌ها</Text>
          </Pressable>
        </View>
        <View style={styles.statPanel}>
          <Text style={styles.statLabel}>حرکت در کاتالوگ</Text>
          {error ? (
            <Pressable accessibilityRole="button" onPress={() => setReloadKey((value) => value + 1)}>
              <Text style={styles.link}>بارگذاری نشد؛ تلاش دوباره</Text>
            </Pressable>
          ) : count === null ? <ActivityIndicator color={theme.colors.primary} /> : <Text style={styles.statValue}>{count.toLocaleString("fa-IR")}</Text>}
        </View>
        <Text style={styles.note}>برای اولین بارگذاری تمرین‌ها به اینترنت نیاز است.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.xl, gap: theme.spacing.xl },
  brandRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm },
  logo: { width: 42, height: 42, borderRadius: theme.radius.md },
  brand: { color: theme.colors.primaryText, fontFamily: "Vazirmatn_700Bold", letterSpacing: 3 },
  panel: { padding: theme.spacing.xl, gap: theme.spacing.md, borderRadius: theme.radius.xxl, backgroundColor: theme.colors.surface },
  title: { color: theme.colors.text, fontSize: theme.typography.title.fontSize, fontFamily: "Vazirmatn_700Bold", textAlign: "right" },
  description: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_400Regular", textAlign: "right" },
  button: { minHeight: 50, alignItems: "center", justifyContent: "center", borderRadius: theme.radius.md, backgroundColor: theme.colors.primary },
  buttonText: { color: theme.colors.onPrimary, fontFamily: "Vazirmatn_700Bold" },
  statPanel: { padding: theme.spacing.xl, gap: theme.spacing.sm, borderRadius: theme.radius.xl, backgroundColor: theme.colors.surface },
  statLabel: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_500Medium", textAlign: "right" },
  statValue: { color: theme.colors.text, fontSize: theme.typography.display.fontSize, fontFamily: "Vazirmatn_700Bold", textAlign: "right" },
  link: { color: theme.colors.primaryText, fontFamily: "Vazirmatn_500Medium", textAlign: "right" },
  note: { color: theme.colors.textSubtle, fontFamily: "Vazirmatn_400Regular", textAlign: "right" },
});
