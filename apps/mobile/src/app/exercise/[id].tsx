import { BackChevron, ForwardChevron } from "../../components/ui/navigation-icons";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { RequireCatalogSession } from "../../features/account/require-catalog-session";
import { CatalogUnavailableError, listRelatedExercises, type CatalogExercise, type CatalogListItem } from "../../features/exercises/catalog.api";
import { getExerciseLabel } from "../../features/exercises/exercise-labels.fa";
import { CatalogIcon, ExerciseCardMetadata } from "../../features/exercises/exercise-icons";
import { exerciseDetailCache } from "../../features/exercises/exercise-detail-storage";
import { resolveExerciseMediaAsset } from "../../features/exercises/exerciseMedia";
import { useThemedStyles, type AppTheme } from "../../styles/useThemedStyles";

interface ExerciseDetail {
  exercise: CatalogExercise;
  mediaBaseUrl: string;
  cached: boolean;
}

type DetailState = { id: string } & (
  { status: "loading" } |
  { status: "ready"; detail: ExerciseDetail } |
  { status: "error"; offline: boolean }
);

const mediaModes = [
  { key: "animation", label: "نمایش حرکت", icon: "play-circle-outline" },
  { key: "photo", label: "تصویر ثابت", icon: "image-outline" },
] as const;

export default function ExerciseDetailScreen() {
  return (
    <RequireCatalogSession>
      <ExerciseDetailContent />
    </RequireCatalogSession>
  );
}

function ExerciseDetailContent() {
  const [theme, styles] = useThemedStyles(createStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [state, setState] = useState<DetailState>({ id, status: "loading" });
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    exerciseDetailCache.load(id).then(
      (detail) => { if (active) setState({ id, status: "ready", detail }); },
      (error: unknown) => { if (active) setState({ id, status: "error", offline: error instanceof CatalogUnavailableError }); },
    );
    return () => { active = false; };
  }, [id, retry]);

  function reload() {
    setState({ id, status: "loading" });
    setRetry((current) => current + 1);
  }

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/exercises");
  }

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.screen}>
      <View style={styles.header}>
        <Pressable accessibilityLabel="بازگشت" accessibilityRole="button" onPress={goBack} style={styles.backButton}>
          <BackChevron accessible={false} color={theme.colors.text} size={23} />
        </Pressable>
        <Text style={styles.headerTitle}>راهنمای حرکت</Text>
      </View>
      {state.id !== id || state.status === "loading" ? (
        <View accessibilityLiveRegion="polite" style={styles.centered}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.mutedText}>در حال بارگذاری جزئیات تمرین</Text>
        </View>
      ) : state.status === "error" ? (
        <View accessibilityLiveRegion="polite" style={styles.centered}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>تمرین بارگذاری نشد</Text>
          <Text style={styles.centeredText}>{state.offline
            ? "نسخه‌ای از این تمرین روی دستگاه ذخیره نشده است. به اینترنت وصل شوید و دوباره تلاش کنید."
            : "دوباره تلاش کنید یا به فهرست تمرین‌ها برگردید."}</Text>
          <Pressable accessibilityRole="button" onPress={reload} style={styles.action}>
            <Text style={styles.actionText}>تلاش دوباره</Text>
          </Pressable>
        </View>
      ) : <ExerciseGuide key={state.id} detail={state.detail} onRefresh={reload} />}
    </SafeAreaView>
  );
}

function ExerciseGuide({ detail, onRefresh }: { detail: ExerciseDetail; onRefresh: () => void }) {
  const [theme, styles] = useThemedStyles(createStyles);
  const { exercise, mediaBaseUrl, cached } = detail;
  const animation = resolveExerciseMediaAsset(exercise.gifUrl, mediaBaseUrl);
  const photo = resolveExerciseMediaAsset(exercise.image, mediaBaseUrl);
  const [mode, setMode] = useState<"animation" | "photo">(animation ? "animation" : "photo");
  const [mediaFailed, setMediaFailed] = useState(false);
  const source = mode === "animation" ? animation : photo;
  const mediaLabel = mode === "animation" ? "نمایش حرکت" : "تصویر ثابت";
  const facts = [
    { label: "عضلهٔ هدف", value: getExerciseLabel("target", exercise.target), icon: <CatalogIcon category="target" value={exercise.target} size={32} /> },
    { label: "تجهیزات", value: getExerciseLabel("equipment", exercise.equipment), icon: <CatalogIcon category="equipment" value={exercise.equipment} size={32} /> },
    { label: "بخش بدن", value: getExerciseLabel("body_part", exercise.bodyPart), icon: <Ionicons accessible={false} name="body-outline" color={theme.colors.primaryText} size={24} /> },
  ] as const;

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.titleBlock}>
        <Text style={styles.category}>{getExerciseLabel("category", exercise.category)}</Text>
        <Text accessibilityRole="header" style={styles.exerciseTitle}>{exercise.name}</Text>
      </View>

      {cached ? (
        <View style={styles.statusBanner}>
          <Ionicons color={theme.colors.primaryText} name="cloud-offline-outline" size={18} />
          <Text accessibilityLiveRegion="polite" style={styles.bannerLabel}>نسخهٔ ذخیره‌شده روی دستگاه</Text>
          <Pressable accessibilityRole="button" onPress={onRefresh} style={styles.textButton}>
            <Text style={styles.linkText}>به‌روزرسانی</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.mediaCard}>
        <View style={styles.mediaStage}>
          {source && !mediaFailed ? (
            <Image
              accessibilityLabel={`${mediaLabel} ${exercise.name}`}
              cachePolicy="disk"
              contentFit="contain"
              onError={() => setMediaFailed(true)}
              recyclingKey={source}
              source={source}
              style={styles.fullImage}
            />
          ) : (
            <View style={styles.mediaFallback}>
              <Ionicons color={theme.colors.primaryText} name="image-outline" size={32} />
              <Text style={styles.centeredText}>رسانهٔ تمرین در دسترس نیست.</Text>
              {source ? (
                <Pressable accessibilityRole="button" onPress={() => setMediaFailed(false)} style={styles.textButton}>
                  <Text style={styles.linkText}>تلاش دوباره</Text>
                </Pressable>
              ) : null}
            </View>
          )}
        </View>
        {animation && photo ? (
          <View accessibilityRole="tablist" style={styles.mediaControls}>
            {mediaModes.map(({ key, label, icon }) => (
              <Pressable
                key={key}
                accessibilityRole="tab"
                accessibilityState={{ selected: mode === key }}
                onPress={() => { setMode(key); setMediaFailed(false); }}
                style={[styles.mediaControl, mode === key && styles.mediaControlActive]}
              >
                <Ionicons name={icon} size={19} color={mode === key ? theme.colors.onPrimary : theme.colors.textMuted} />
                <Text style={[styles.mutedText, mode === key && styles.activeText]}>{label}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      <View style={styles.factRow}>
        {facts.map(({ label, value, icon }) => (
          <View key={label} style={styles.fact}>
            {icon}
            <View style={styles.rowCopy}>
              <Text style={styles.mutedText}>{label}</Text>
              <Text style={styles.itemTitle}>{value}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>مراحل اجرا</Text>
        {exercise.instructions.length > 0 ? (
          <View style={styles.stepList}>
            {exercise.instructions.map((instruction, index) => (
              <View key={index} style={[styles.step, index > 0 && styles.divider]}>
                <Text style={styles.stepNumber}>{(index + 1).toLocaleString("fa-IR")}</Text>
                <Text style={styles.stepText}>{instruction}</Text>
              </View>
            ))}
          </View>
        ) : <Text style={styles.mutedText}>مراحل اجرای این حرکت ثبت نشده است.</Text>}
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>عضلات درگیر</Text>
        <View style={styles.chips}>
          <View style={styles.chip}>
            <CatalogIcon category="muscleGroup" value={exercise.muscleGroup} size={26} />
            <Text style={styles.chipText}>{`عضلهٔ اصلی: ${getExerciseLabel("muscle", exercise.muscleGroup)}`}</Text>
          </View>
        </View>
        {exercise.secondaryMuscles.length > 0 ? (
          <>
            <Text style={styles.mutedText}>عضلات کمکی</Text>
            <View style={styles.chips}>
              {[...new Set(exercise.secondaryMuscles)].map((muscle) => (
                <View key={muscle} style={styles.chip}>
                  <CatalogIcon category="secondaryMuscle" value={muscle} size={24} />
                  <Text style={styles.chipText}>{getExerciseLabel("muscle", muscle)}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}
      </View>

      {cached ? null : <RelatedExercises exercise={exercise} mediaBaseUrl={mediaBaseUrl} />}
    </ScrollView>
  );
}

type RelatedState = { status: "loading" | "error" } | { status: "ready"; items: CatalogListItem[] };

function RelatedExercises({ exercise, mediaBaseUrl }: { exercise: CatalogExercise; mediaBaseUrl: string }) {
  const [theme, styles] = useThemedStyles(createStyles);
  const router = useRouter();
  const [state, setState] = useState<RelatedState>({ status: "loading" });
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    listRelatedExercises(exercise).then(
      (items) => { if (active) setState({ status: "ready", items }); },
      () => { if (active) setState({ status: "error" }); },
    );
    return () => { active = false; };
  }, [exercise, retry]);

  if (state.status === "ready" && state.items.length === 0) return null;

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>تمرین‌های مرتبط</Text>
      {state.status === "ready" ? (
        <View style={styles.relatedList}>
          {state.items.map((item) => {
            const thumbnail = resolveExerciseMediaAsset(item.image, mediaBaseUrl);
            const equipment = getExerciseLabel("equipment", item.equipment);
            const target = getExerciseLabel("target", item.target);
            return (
              <Pressable
                key={item.id}
                accessibilityLabel={`${item.name}، ${target}، ${equipment}`}
                accessibilityRole="link"
                onPress={() => router.push({ pathname: "/exercise/[id]", params: { id: item.id } })}
                style={({ pressed }) => [styles.relatedRow, pressed && styles.pressed]}
              >
                <View style={styles.thumbnail}>
                  <Ionicons name="barbell-outline" size={23} color={theme.colors.primaryText} />
                  {thumbnail ? <Image cachePolicy="disk" contentFit="contain" source={thumbnail} style={styles.thumbnailImage} /> : null}
                </View>
                <View style={styles.rowCopy}>
                  <Text style={styles.itemTitle}>{item.name}</Text>
                  <ExerciseCardMetadata exercise={item} />
                </View>
                <ForwardChevron accessible={false} size={18} color={theme.colors.textSubtle} />
              </Pressable>
            );
          })}
        </View>
      ) : state.status === "error" ? (
        <View style={styles.statusBanner}>
          <Text accessibilityLiveRegion="polite" style={styles.bannerLabel}>تمرین‌های مرتبط بارگذاری نشد.</Text>
          <Pressable accessibilityRole="button" onPress={() => {
            setState({ status: "loading" });
            setRetry((current) => current + 1);
          }} style={styles.textButton}>
            <Text style={styles.linkText}>تلاش دوباره</Text>
          </Pressable>
        </View>
      ) : <ActivityIndicator accessibilityLabel="بارگذاری تمرین‌های مرتبط" color={theme.colors.primary} />}
    </View>
  );
}

const createStyles = ({ colors, radius, spacing }: AppTheme) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    direction: "ltr", flexDirection: "row-reverse", alignItems: "center",
    gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.border,
  },
  backButton: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  headerTitle: { color: colors.textMuted, fontFamily: "Vazirmatn_600SemiBold", fontSize: 14, writingDirection: "rtl" },
  content: {
    width: "100%", maxWidth: 720, alignSelf: "center", gap: spacing.lg,
    paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxxl,
  },
  titleBlock: { gap: spacing.xs, paddingRight: spacing.md, borderRightWidth: 4, borderRightColor: colors.primary },
  category: { color: colors.primaryText, fontFamily: "Vazirmatn_600SemiBold", fontSize: 14, textAlign: "right", writingDirection: "rtl" },
  exerciseTitle: { color: colors.text, fontFamily: "Vazirmatn_700Bold", fontSize: 29, textAlign: "right", writingDirection: "rtl" },
  mediaCard: { overflow: "hidden", borderWidth: 1, borderColor: colors.border, borderRadius: radius.xl, backgroundColor: colors.surface },
  mediaStage: { height: 270, backgroundColor: colors.surfaceRaised },
  fullImage: { width: "100%", height: "100%" },
  mediaFallback: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.md, gap: spacing.xs },
  mediaControls: { direction: "ltr", flexDirection: "row-reverse", padding: spacing.xs, gap: spacing.xs },
  mediaControl: {
    flex: 1, minHeight: 48, flexDirection: "row-reverse", flexWrap: "wrap",
    alignItems: "center", justifyContent: "center", padding: spacing.xs, gap: spacing.xs, borderRadius: radius.md,
  },
  mediaControlActive: { backgroundColor: colors.primary },
  activeText: { color: colors.onPrimary, fontFamily: "Vazirmatn_600SemiBold" },
  factRow: { direction: "ltr", flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.sm },
  fact: {
    flex: 1, minWidth: 135, flexDirection: "row-reverse", alignItems: "center", gap: spacing.sm,
    padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface,
  },
  section: { gap: spacing.sm, marginTop: spacing.sm },
  sectionTitle: { color: colors.text, fontFamily: "Vazirmatn_700Bold", fontSize: 20, textAlign: "right", writingDirection: "rtl" },
  stepList: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, backgroundColor: colors.surface },
  step: { direction: "ltr", flexDirection: "row-reverse", alignItems: "flex-start", gap: spacing.md, padding: spacing.md },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  stepNumber: {
    minWidth: 34, borderRadius: radius.sm, paddingHorizontal: spacing.xs, paddingVertical: spacing.xxs,
    color: colors.primaryText, backgroundColor: colors.primaryMuted, fontFamily: "Vazirmatn_700Bold", fontSize: 15, textAlign: "center",
  },
  stepText: { flex: 1, color: colors.text, fontFamily: "Vazirmatn_400Regular", fontSize: 15, lineHeight: 26, textAlign: "right", writingDirection: "rtl" },
  chips: { direction: "ltr", flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.xs },
  chip: {
    flexDirection: "row-reverse", alignItems: "center", gap: spacing.xs, maxWidth: "100%",
    backgroundColor: colors.surfaceRaised, borderRadius: radius.pill,
    paddingHorizontal: spacing.sm, paddingVertical: spacing.xxs,
  },
  chipText: {
    flexShrink: 1, color: colors.text, fontFamily: "Vazirmatn_500Medium", fontSize: 13, textAlign: "right", writingDirection: "rtl",
  },
  relatedList: { gap: spacing.xs },
  relatedRow: {
    direction: "ltr", flexDirection: "row-reverse", alignItems: "center", gap: spacing.md,
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.sm, backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.surfaceRaised },
  thumbnail: {
    width: 66, height: 66, borderRadius: radius.md, overflow: "hidden",
    alignItems: "center", justifyContent: "center", backgroundColor: colors.surfaceRaised,
  },
  thumbnailImage: { ...StyleSheet.absoluteFillObject },
  rowCopy: { flex: 1, gap: spacing.xxs },
  itemTitle: { color: colors.text, fontFamily: "Vazirmatn_600SemiBold", fontSize: 15, textAlign: "right", writingDirection: "rtl" },
  mutedText: { color: colors.textMuted, fontFamily: "Vazirmatn_400Regular", fontSize: 13, textAlign: "right", writingDirection: "rtl" },
  statusBanner: {
    direction: "ltr", flexDirection: "row-reverse", alignItems: "center", gap: spacing.xs,
    paddingHorizontal: spacing.md, borderRadius: radius.md, backgroundColor: colors.primaryMuted,
  },
  bannerLabel: { flex: 1, color: colors.text, fontFamily: "Vazirmatn_500Medium", fontSize: 13, textAlign: "right", writingDirection: "rtl" },
  textButton: { minHeight: 48, justifyContent: "center", paddingHorizontal: spacing.xs, flexShrink: 1 },
  linkText: { color: colors.primaryText, fontFamily: "Vazirmatn_700Bold", fontSize: 13, textAlign: "right", writingDirection: "rtl" },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.sm, padding: spacing.xl },
  centeredText: { color: colors.textMuted, fontFamily: "Vazirmatn_400Regular", fontSize: 14, textAlign: "center", writingDirection: "rtl" },
  action: { minHeight: 48, justifyContent: "center", paddingHorizontal: spacing.lg, borderRadius: radius.md, backgroundColor: colors.primary },
  actionText: { color: colors.onPrimary, fontFamily: "Vazirmatn_700Bold", fontSize: 14, textAlign: "center", writingDirection: "rtl" },
});
