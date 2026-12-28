import { useMemo, useState } from "react";
import { Image, PanResponder, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { BackArrow, ForwardArrow } from "../components/ui/navigation-icons";
import { Button, Stack, Text } from "../components/ui";
import { rtlSwipeStep } from "../features/onboarding/rtl-swipe";
import { introLayout } from "../features/discover/intro-layout";
import { OnboardingArtwork, type ArtworkKind } from "../features/onboarding/OnboardingArtwork";
import { useThemedStyles, type AppTheme } from "../styles/useThemedStyles";

const slides = [
  { id: "catalog", title: "حرکت مناسب را پیدا کن", description: "حرکت‌های بدنسازی را جست‌وجو کن و فهرست را بر اساس دسته یا وسیلهٔ تمرین فیلتر کن." },
  { id: "guide", title: "اجرای حرکت را ببین", description: "تصویر، نمایش متحرک، راهنمای فارسی و عضلات درگیر هر حرکت را یک‌جا ببین." },
  { id: "profile", title: "حساب المپیک بساز", description: "با شمارهٔ همراه و رمز عبور وارد شو و تمرینت را شروع کن." },
] satisfies { id: ArtworkKind; title: string; description: string }[];

const persianNumber = new Intl.NumberFormat("fa-IR");

export default function OnboardingScreen() {
  const router = useRouter();
  const [, styles] = useThemedStyles(createStyles);
  const { width, height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const layout = introLayout(width - insets.left - insets.right, fontScale);
  const [page, setPage] = useState(0);
  const [pendingRoute, setPendingRoute] = useState<"/login" | "/" | null>(null);
  const [error, setError] = useState("");
  const swipe = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, { dx, dy, numberActiveTouches }) =>
      !pendingRoute && numberActiveTouches === 1 && rtlSwipeStep(dx, dy, 12) !== 0,
    onPanResponderRelease: (_, { dx, dy }) => {
      const step = rtlSwipeStep(dx, dy, 42);
      if (step) setPage((current) => Math.min(slides.length - 1, Math.max(0, current + step)));
    },
  }), [pendingRoute]);
  const slide = slides[page];
  const artworkHeight = Math.round(Math.max(144, Math.min(layout.split ? 286 : 248, height * 0.34)));
  const isLastSlide = page === slides.length - 1;

  async function proceed(path: "/login" | "/") {
    if (pendingRoute) return;
    setPendingRoute(path);
    setError("");
    try {
      await SecureStore.setItemAsync("olympic.onboarded", "1");
      router.replace(path);
    } catch {
      setError("آماده‌سازی برنامه انجام نشد. دوباره تلاش کن.");
    } finally {
      setPendingRoute(null);
    }
  }

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={[styles.content, { width: layout.width, paddingHorizontal: layout.padding }]} showsVerticalScrollIndicator={false}>
        <Stack axis="horizontal" style={styles.header}>
          <Stack axis="horizontal" gap="xs" style={styles.brand} accessible accessibilityLabel="المپیک">
            <Image source={require("../../assets/branding/app-icon.png")} style={styles.logo} />
            <Text style={styles.wordmark}>OLYMPIC</Text>
          </Stack>
          <Button variant="ghost" size="sm" loading={pendingRoute === "/login"} disabled={!!pendingRoute} onPress={() => void proceed("/login")}>ورود</Button>
        </Stack>

        <View {...swipe.panHandlers} style={[styles.slide, layout.split && styles.slideWide]}>
          <View style={layout.split ? styles.artworkWide : undefined}>
            <OnboardingArtwork kind={slide.id} height={artworkHeight} />
          </View>
          <Stack gap="xs" style={layout.split ? styles.copyWide : undefined}>
            <Text variant="heading" align="right" accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.title}>{slide.title}</Text>
            <Text tone="muted" align="right">{slide.description}</Text>
          </Stack>
        </View>

        <View style={styles.footer}>
          <View style={styles.pagination}>
            {slides.map((slide, index) => (
              <Pressable
                key={slide.id}
                accessibilityRole="button"
                accessibilityLabel={`اسلاید ${persianNumber.format(index + 1)}، ${slide.title}`}
                disabled={!!pendingRoute}
                accessibilityState={{ selected: page === index, disabled: !!pendingRoute }}
                onPress={() => setPage(index)}
                style={styles.dotTouch}
              >
                <View style={[styles.dot, page === index && styles.activeDot]} />
              </Pressable>
            ))}
          </View>
          <Stack axis="horizontal" gap="sm" style={styles.actions}>
            {page > 0 ? (
              <Button size="lg" variant="secondary" icon={BackArrow} disabled={!!pendingRoute} onPress={() => setPage(page - 1)}>قبلی</Button>
            ) : null}
            <Button style={styles.primaryAction} size="lg" trailingIcon={ForwardArrow} loading={pendingRoute === "/"} disabled={!!pendingRoute}
              onPress={isLastSlide ? () => void proceed("/") : () => setPage(page + 1)}
            >
              {isLastSlide ? "رفتن به خانه" : "بعدی"}
            </Button>
          </Stack>
          {!isLastSlide ? (
            <Button variant="ghost" disabled={!!pendingRoute} onPress={() => void proceed("/")}>رفتن به خانه</Button>
          ) : null}
          {error ? <Text tone="danger" align="right" accessibilityRole="alert">{error}</Text> : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = ({ colors, spacing, radius }: AppTheme) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, alignSelf: "center", paddingTop: spacing.sm, paddingBottom: spacing.md, gap: spacing.xl },
  header: { alignItems: "center", justifyContent: "space-between" },
  brand: { alignItems: "center" },
  logo: { width: 36, height: 36, borderRadius: radius.md },
  wordmark: { fontFamily: "Vazirmatn_700Bold", fontSize: 15, letterSpacing: 2 },
  slide: { gap: spacing.md },
  slideWide: { direction: "ltr", flexDirection: "row-reverse", alignItems: "center", gap: spacing.xl },
  artworkWide: { flex: 1.15 },
  copyWide: { flex: 1 },
  title: { fontSize: 30, lineHeight: 44 },
  footer: { marginTop: "auto", gap: spacing.xs },
  pagination: { direction: "ltr", flexDirection: "row-reverse", alignSelf: "center" },
  dotTouch: { minWidth: 44, minHeight: 44, justifyContent: "center", alignItems: "center" },
  dot: { width: 8, height: 8, borderRadius: radius.pill, backgroundColor: colors.textSubtle },
  activeDot: { width: 26, backgroundColor: colors.primaryText },
  actions: { flexWrap: "wrap" },
  primaryAction: { flex: 1, minWidth: 144 },
});
