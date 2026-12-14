import { useRef, useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type ViewToken } from "react-native";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowLeft, ArrowRight, Dumbbell } from "lucide-react-native";
import { Button } from "../components/ui/button";
import { OnboardingArtwork, type ArtworkKind } from "../features/onboarding/OnboardingArtwork";
import { useThemedStyles, type AppTheme } from "../styles/useThemedStyles";

const slides = [
  { id: "catalog", title: "حرکت مناسب را پیدا کن", description: "حرکت‌های بدنسازی را جست‌وجو کن و فهرست را بر اساس دسته یا وسیلهٔ تمرین فیلتر کن." },
  { id: "guide", title: "اجرای حرکت را ببین", description: "تصویر، نمایش متحرک، راهنمای فارسی و عضلات درگیر هر حرکت را یک‌جا ببین." },
  { id: "profile", title: "پروفایل تمرینت را بساز", description: "بعد از تأیید شمارهٔ همراه، هدف و سابقهٔ تمرینت را ثبت کن و هر وقت خواستی تغییر بده." },
] satisfies { id: ArtworkKind; title: string; description: string }[];

const persianNumber = new Intl.NumberFormat("fa-IR");

export default function OnboardingScreen() {
  const router = useRouter();
  const [theme, styles] = useThemedStyles(createStyles);
  const { width, height } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const [pendingRoute, setPendingRoute] = useState<"/login" | "/register" | null>(null);
  const [error, setError] = useState("");
  const slider = useRef<FlatList<(typeof slides)[number]>>(null);
  const viewability = useRef({ itemVisiblePercentThreshold: 75 });
  const onSlideVisible = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    const index = viewableItems[0]?.index;
    if (index != null) setPage(index);
  });
  const slideWidth = Math.min(width, 520);
  const artworkHeight = Math.max(175, Math.min(285, height * 0.35));
  const isLastSlide = page === slides.length - 1;

  async function proceed(path: "/login" | "/register") {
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

  function goToSlide(index: number) {
    slider.current?.scrollToIndex({ index, animated: true });
  }

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={[styles.content, { width: slideWidth }]}>
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={styles.brandMark}><Dumbbell size={21} color={theme.colors.onPrimary} /></View>
            <Text style={styles.brand}>OLYMPIC<Text style={styles.brandDot}>.</Text></Text>
          </View>
          <Button variant="ghost" size="sm" disabled={!!pendingRoute} onPress={() => void proceed("/login")} textStyle={styles.login}>ورود</Button>
        </View>

        <FlatList
          key={slideWidth}
          ref={slider}
          data={slides}
          horizontal
          inverted
          pagingEnabled
          initialScrollIndex={page}
          showsHorizontalScrollIndicator={false}
          style={styles.slider}
          getItemLayout={(_, index) => ({ index, length: slideWidth, offset: index * slideWidth })}
          viewabilityConfig={viewability.current}
          onViewableItemsChanged={onSlideVisible.current}
          renderItem={({ item, index }) => (
            <View
              style={[styles.slide, { width: slideWidth }]}
              accessibilityElementsHidden={index !== page}
              importantForAccessibility={index === page ? "auto" : "no-hide-descendants"}
            >
              <OnboardingArtwork kind={item.id} height={artworkHeight} />
              <Text accessibilityRole="header" style={styles.title}>{item.title}</Text>
              <Text style={styles.description}>{item.description}</Text>
            </View>
          )}
        />

        <View style={styles.footer}>
          <View style={styles.pagination}>
            {slides.map((slide, index) => (
              <Pressable
                key={slide.id}
                accessibilityRole="button"
                accessibilityLabel={`اسلاید ${persianNumber.format(index + 1)}، ${slide.title}`}
                accessibilityState={{ selected: page === index }}
                onPress={() => goToSlide(index)}
                style={styles.dotTouch}
              >
                <View style={[styles.dot, page === index && styles.activeDot]} />
              </Pressable>
            ))}
          </View>
          <View style={styles.actions}>
            <View style={styles.primaryAction}>
              <Button
                size="lg"
                icon={ArrowLeft}
                loading={pendingRoute === "/register"}
                disabled={!!pendingRoute}
                onPress={isLastSlide ? () => void proceed("/register") : () => goToSlide(page + 1)}
              >
                {isLastSlide ? "ساخت حساب" : "بعدی"}
              </Button>
            </View>
            <Button
              size="icon"
              variant="outline"
              icon={ArrowRight}
              accessibilityLabel="اسلاید قبلی"
              disabled={!!pendingRoute || page === 0}
              onPress={() => goToSlide(page - 1)}
            />
          </View>
          {!isLastSlide && (
            <Button variant="ghost" disabled={!!pendingRoute} onPress={() => void proceed("/register")} textStyle={styles.skip}>رفتن به ثبت‌نام</Button>
          )}
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.colors.background },
  content: { flexGrow: 1, alignSelf: "center", paddingTop: 12, paddingBottom: 22, gap: 15 },
  topBar: { paddingHorizontal: 20, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 9 },
  brandMark: { width: 38, height: 38, borderRadius: 12, backgroundColor: theme.colors.primary, alignItems: "center", justifyContent: "center" },
  brand: { color: theme.colors.text, fontFamily: "Vazirmatn_700Bold", fontSize: 17, letterSpacing: 2 },
  brandDot: { color: theme.colors.primary },
  login: { color: theme.colors.primaryText },
  slider: { direction: "ltr", flexGrow: 0 },
  slide: { paddingHorizontal: 20, gap: 11 },
  title: { marginTop: 10, color: theme.colors.text, fontFamily: "Vazirmatn_700Bold", fontSize: 28, lineHeight: 41, textAlign: "right" },
  description: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_400Regular", fontSize: 15, lineHeight: 25, textAlign: "right" },
  footer: { marginTop: "auto", paddingHorizontal: 20, gap: 9 },
  pagination: { flexDirection: "row-reverse", alignSelf: "center" },
  dotTouch: { minWidth: 44, minHeight: 44, justifyContent: "center", alignItems: "center" },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.textSubtle },
  activeDot: { width: 25, backgroundColor: theme.colors.primaryText },
  actions: { flexDirection: "row", alignItems: "center", gap: 10 },
  primaryAction: { flex: 1 },
  skip: { color: theme.colors.textMuted, fontSize: 14 },
  error: { color: theme.colors.danger, textAlign: "right", fontFamily: "Vazirmatn_400Regular" },
});
