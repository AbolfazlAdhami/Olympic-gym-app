import { useEffect, useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Link } from "expo-router";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { loadCatalogRelease } from "../exercises/catalog.api";
import { useThemedStyles, type AppTheme } from "../../styles/useThemedStyles";
import { featurePages } from "./feature-pages";

const homeFeatures = ["programs", "nutrition", "habits", "progress"] as const;

export function HomeDashboard({ signedIn }: { signedIn: boolean }) {
  const [theme, styles] = useThemedStyles(createStyles);
  const [count, setCount] = useState<number>();
  const subscription = featurePages.subscription;

  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    void loadCatalogRelease().then(
      (release) => { if (active) setCount(release.count); },
      () => {},
    );
    return () => { active = false; };
  }, [signedIn]);

  return (
    <SafeAreaView edges={signedIn ? ["top", "left", "right"] : ["top", "bottom", "left", "right"]} style={styles.page}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View accessible accessibilityLabel="المپیک" style={styles.brand}>
            <Image source={require("../../../assets/branding/app-icon.png")} style={styles.logo} />
            <Text style={styles.wordmark}>OLYMPIC</Text>
          </View>
          <Link href={signedIn ? "/account" : "/login"} asChild>
            <Pressable accessibilityRole="link" style={styles.headerAction}>
              <Text style={styles.linkText}>{signedIn ? "حساب من" : "ورود"}</Text>
            </Pressable>
          </Link>
        </View>

        <View style={styles.hero}>
          <View pointerEvents="none" style={styles.heroAccent} />
          <Text accessibilityRole="header" style={styles.title}>
            {signedIn ? "کتابخانهٔ حرکت‌ها" : "به المپیک خوش آمدید"}
          </Text>
          <Text style={styles.heroText}>
            {signedIn
              ? count === undefined
                ? "جست‌وجوی تمرین‌ها و راهنمای اجرای حرکت"
                : `${count.toLocaleString("fa-IR")} حرکت با راهنمای اجرا`
              : "با شمارهٔ همراه حساب بساز و به کتابخانهٔ حرکت‌ها دسترسی پیدا کن."}
          </Text>
          <Link href={signedIn ? "/(tabs)/exercises" : "/register"} asChild>
            <Pressable accessibilityRole="link" style={({ pressed }) => [styles.primaryAction, pressed && styles.primaryPressed]}>
              <Text style={styles.primaryText}>{signedIn ? "مشاهدهٔ تمرین‌ها" : "ثبت‌نام"}</Text>
              <Ionicons accessible={false} color={theme.colors.onPrimary} name="arrow-back" size={20} />
            </Pressable>
          </Link>
        </View>

        <Link href={{ pathname: "/preview/[feature]", params: { feature: "subscription" } }} asChild>
          <Pressable accessibilityRole="link" style={({ pressed }) => [styles.subscription, pressed && styles.pressed]}>
            <View style={styles.tileIcon}>
              <Ionicons accessible={false} color={theme.colors.primaryText} name={subscription.icon} size={23} />
            </View>
            <View style={styles.subscriptionCopy}>
              <Text style={styles.tileTitle}>{subscription.title}</Text>
              <Text style={styles.mutedText}>پیش‌نمایش اشتراک مایکت</Text>
            </View>
            <Ionicons accessible={false} color={theme.colors.textSubtle} name="chevron-back" size={18} />
          </Pressable>
        </Link>

        <View style={styles.features}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>برنامه و پیگیری</Text>
          <View style={styles.grid}>
            {homeFeatures.map((feature) => {
              const page = featurePages[feature];
              return (
                <Link
                  key={feature}
                  href={signedIn && feature === "programs" ? "/program" : signedIn && feature === "progress" ? "/weight-progress" : { pathname: "/preview/[feature]", params: { feature } }}
                  asChild
                >
                  <Pressable accessibilityRole="link" style={({ pressed }) => [styles.tile, pressed && styles.pressed]}>
                    <View style={styles.tileIcon}>
                      <Ionicons accessible={false} color={theme.colors.primaryText} name={page.icon} size={24} />
                    </View>
                    <Text style={styles.tileTitle}>{page.title}</Text>
                    {feature === "programs" ? <Text style={styles.mutedText}>ساخت و ثبت برنامه</Text> : null}
                    {feature === "nutrition" ? <Text style={styles.mutedText}>ثبت وعده‌های غذایی</Text> : null}
                  </Pressable>
                </Link>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = ({ colors, spacing, radius }: AppTheme) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: {
    width: "100%", maxWidth: 680, alignSelf: "center",
    paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xxl, gap: spacing.lg,
  },
  header: {
    direction: "ltr", flexDirection: "row-reverse", alignItems: "center",
    justifyContent: "space-between", gap: spacing.sm,
  },
  brand: { flexDirection: "row-reverse", alignItems: "center", gap: spacing.xs, flexShrink: 1 },
  logo: { width: 40, height: 40, borderRadius: radius.md },
  wordmark: { color: colors.text, fontFamily: "Vazirmatn_700Bold", fontSize: 16, letterSpacing: 2 },
  headerAction: {
    minHeight: 48, justifyContent: "center", paddingHorizontal: spacing.md,
    borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  linkText: { color: colors.primaryText, fontFamily: "Vazirmatn_700Bold", fontSize: 14, textAlign: "right", writingDirection: "rtl" },
  hero: {
    overflow: "hidden", gap: spacing.sm, padding: spacing.lg,
    borderRadius: radius.xxl, borderRightWidth: 4, borderRightColor: colors.primary, backgroundColor: colors.surfaceRaised,
  },
  heroAccent: {
    position: "absolute", bottom: -96, left: -58, width: 205, height: 205,
    borderWidth: 28, borderRadius: 103, borderColor: colors.primaryMuted,
  },
  title: { color: colors.text, fontFamily: "Vazirmatn_700Bold", fontSize: 30, textAlign: "right", writingDirection: "rtl" },
  heroText: { color: colors.textMuted, fontFamily: "Vazirmatn_400Regular", fontSize: 14, lineHeight: 25, textAlign: "right", writingDirection: "rtl" },
  primaryAction: {
    direction: "ltr", flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between",
    minHeight: 52, gap: spacing.sm, marginTop: spacing.xs,
    paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.md, backgroundColor: colors.primary,
  },
  primaryText: { flexShrink: 1, color: colors.onPrimary, fontFamily: "Vazirmatn_700Bold", fontSize: 15, textAlign: "right", writingDirection: "rtl" },
  primaryPressed: { backgroundColor: colors.primaryPressed },
  subscription: {
    direction: "ltr", flexDirection: "row-reverse", alignItems: "center", gap: spacing.sm,
    padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  subscriptionCopy: { flex: 1, gap: spacing.xxs },
  features: { gap: spacing.sm },
  sectionTitle: { color: colors.text, fontFamily: "Vazirmatn_700Bold", fontSize: 19, textAlign: "right", writingDirection: "rtl" },
  grid: { direction: "ltr", flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.sm },
  tile: {
    flexBasis: "46%", flexGrow: 1, minWidth: 120, gap: spacing.xs, alignItems: "flex-end", padding: spacing.md,
    borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  tileIcon: {
    width: 42, height: 42, alignItems: "center", justifyContent: "center",
    borderRadius: radius.md, backgroundColor: colors.primaryMuted,
  },
  tileTitle: { color: colors.text, fontFamily: "Vazirmatn_700Bold", fontSize: 15, textAlign: "right", writingDirection: "rtl" },
  mutedText: { color: colors.textMuted, fontFamily: "Vazirmatn_400Regular", fontSize: 13, textAlign: "right", writingDirection: "rtl" },
  pressed: { backgroundColor: colors.surfaceRaised, borderColor: colors.primary },
});
