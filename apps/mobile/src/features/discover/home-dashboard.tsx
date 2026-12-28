import { ForwardArrow, ForwardChevron } from "../../components/ui/navigation-icons";
import { useEffect, useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { ArrowUpLeft } from "lucide-react-native";
import { Link } from "expo-router";
import { Image, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Card, Stack, Text } from "../../components/ui";
import { loadCatalogRelease } from "../exercises/catalog.api";
import { useThemedStyles, type AppTheme } from "../../styles/useThemedStyles";
import { featurePages } from "./feature-pages";
import { introLayout } from "./intro-layout";

const tools = ["nutrition", "habits", "subscription"] as const;

export function HomeDashboard({ signedIn }: { signedIn: boolean }) {
  const [theme, styles] = useThemedStyles(createStyles);
  const { width, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const layout = introLayout(width - insets.left - insets.right, fontScale);
  const [count, setCount] = useState<number>();

  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    void loadCatalogRelease().then(
      (release) => {
        if (active) setCount(release.count);
      },
      () => {},
    );
    return () => {
      active = false;
    };
  }, [signedIn]);

  return (
    <SafeAreaView edges={signedIn ? ["top", "left", "right"] : ["top", "bottom", "left", "right"]} style={styles.page}>
      <ScrollView contentContainerStyle={[styles.content, { width: layout.width, paddingHorizontal: layout.padding }]} showsVerticalScrollIndicator={false}>
        <Stack axis="horizontal" style={styles.header}>
          <Stack axis="horizontal" gap="xs" style={styles.brand} accessible accessibilityLabel="المپیک">
            <Image source={require("../../../assets/branding/app-icon.png")} style={styles.logo} />
            <Text style={styles.wordmark}>OLYMPIC</Text>
          </Stack>
          <Link href={signedIn ? "/account" : "/login"} asChild>
            <Button accessibilityRole="link" variant="ghost" size="sm">
              {signedIn ? "حساب من" : "ورود"}
            </Button>
          </Link>
        </Stack>

        <Card padding="xxs" style={[styles.hero, layout.split && styles.heroWide]}>
          <View style={[styles.cover, layout.split && styles.coverWide]}>
            <Image accessible={false} source={require("../../../assets/onboarding/bench-press.jpg")} resizeMode="cover" style={styles.coverImage} />
            <View style={styles.coverShade} />
            <Text variant="heading" align="right" style={styles.heroTitle}>
              {signedIn ? "کتابخانهٔ حرکت‌ها" : "به المپیک خوش آمدید"}
            </Text>
          </View>
          <Stack gap="md" style={[styles.heroCopy, layout.split && styles.heroCopyWide]}>
            <Text tone="muted" align="right">
              {signedIn ? (count === undefined ? "جست‌وجوی تمرین‌ها و راهنمای اجرای حرکت" : `${count.toLocaleString("fa-IR")} حرکت با راهنمای اجرا`) : "با شمارهٔ همراه حساب بساز و به کتابخانهٔ حرکت‌ها دسترسی پیدا کن."}
            </Text>
            <Link href={signedIn ? "/(tabs)/exercises" : "/register"} asChild>
              <Button accessibilityRole="link" fullWidth trailingIcon={ForwardArrow}>
                {signedIn ? "مشاهدهٔ تمرین‌ها" : "ثبت‌نام"}
              </Button>
            </Link>
          </Stack>
        </Card>

        <Stack gap="sm">
          <Text variant="subtitle" align="right">
            برنامه و پیشرفت
          </Text>
          <View style={[styles.grid, { gap: layout.columnGap }]}>
            {(["programs", "progress"] as const).map((feature) => {
              const page = featurePages[feature];
              return (
                <Link key={feature} href={signedIn ? (feature === "programs" ? "/program" : "/weight-progress") : { pathname: "/preview/[feature]", params: { feature } }} asChild>
                  <Pressable accessibilityRole="link" style={({ pressed }) => [styles.shortcut, { width: layout.shortcutWidth }, feature === "programs" && styles.programShortcut, pressed && styles.pressed]}>
                    <Stack axis="horizontal" style={styles.header}>
                      <Ionicons accessible={false} name={page.icon} color={theme.colors.primaryText} size={27} />
                      <ArrowUpLeft accessible={false} size={17} color={theme.colors.textMuted} />
                    </Stack>
                    <Text variant="subtitle" align="right" style={styles.shortcutTitle}>
                      {page.title}
                    </Text>
                    <Text variant="caption" align="right">
                      {feature === "programs" ? "ساخت و ثبت برنامه" : "ثبت وزن و مشاهدهٔ روند"}
                    </Text>
                  </Pressable>
                </Link>
              );
            })}
          </View>
        </Stack>

        <Stack gap="sm">
          <Text variant="subtitle" align="right">
            امکانات بیشتر
          </Text>
          <View style={[styles.grid, { gap: layout.columnGap }]}>
            {tools.map((feature) => (
              <Link key={feature} href={{ pathname: "/preview/[feature]", params: { feature } }} asChild>
                <Pressable accessibilityRole="link" style={({ pressed }) => [styles.tool, { width: feature === "subscription" && layout.toolColumns === 2 ? layout.contentWidth : layout.toolWidth }, pressed && styles.pressed]}>
                  <Ionicons accessible={false} name={featurePages[feature].icon} color={theme.colors.primaryText} size={22} />
                  <Text align="right" style={styles.toolText}>
                    {featurePages[feature].title}
                  </Text>
                  <ForwardChevron accessible={false} color={theme.colors.textSubtle} size={17} />
                </Pressable>
              </Link>
            ))}
          </View>
        </Stack>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = ({ colors, spacing, radius }: AppTheme) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.background },
    content: {
      alignSelf: "center",
      paddingTop: spacing.sm,
      paddingBottom: spacing.xxl,
      gap: spacing.xl,
    },
    header: { alignItems: "center", justifyContent: "space-between" },
    brand: { alignItems: "center", flexShrink: 1 },
    logo: { width: 36, height: 36, borderRadius: radius.md },
    wordmark: { fontFamily: "Vazirmatn_700Bold", fontSize: 15, letterSpacing: 2 },
    hero: { padding: 0, overflow: "hidden" },
    heroWide: { direction: "ltr", flexDirection: "row-reverse" },
    cover: { minHeight: 170, justifyContent: "flex-end", padding: spacing.md, backgroundColor: "#252021" },
    coverWide: { flex: 1, minHeight: 208 },
    coverImage: { ...StyleSheet.absoluteFillObject, width: "100%", height: "100%" },
    coverShade: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(12, 9, 8, 0.62)" },
    heroTitle: { color: "#FFFFFF" },
    heroCopy: { padding: spacing.md },
    heroCopyWide: { flex: 1, justifyContent: "center", padding: spacing.lg },
    grid: { direction: "ltr", flexDirection: "row-reverse", flexWrap: "wrap", alignItems: "stretch" },
    shortcut: { minHeight: 124, borderRadius: radius.xl, backgroundColor: colors.surface, padding: spacing.md, gap: spacing.xxs },
    programShortcut: { backgroundColor: colors.primaryMuted },
    shortcutTitle: { marginTop: spacing.sm, fontSize: 17 },
    tool: {
      direction: "ltr",
      flexDirection: "row-reverse",
      alignItems: "center",
      minHeight: 54,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      gap: spacing.sm,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
    },
    toolText: { flex: 1, fontSize: 14 },
    pressed: { opacity: 0.75 },
  });
