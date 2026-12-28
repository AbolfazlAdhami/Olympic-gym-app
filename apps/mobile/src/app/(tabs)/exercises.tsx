import { ForwardChevron } from "../../components/ui/navigation-icons";
import { memo, useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, Keyboard, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import Ionicons from "@expo/vector-icons/Ionicons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { EQUIPMENT_VALUES, EXERCISE_CATEGORIES, exerciseSearchTerms, matchesExerciseSearch } from "@gym-app/shared";
import type { ExerciseCategory } from "@gym-app/shared";
import type { IconValue } from "@gym-app/exercise-icons";
import { CatalogUnavailableError, listCatalogExercises, loadCatalogRelease, type CatalogListItem } from "../../features/exercises/catalog.api";
import { exerciseDetailCache } from "../../features/exercises/exercise-detail-storage";
import { getExerciseLabel } from "../../features/exercises/exercise-labels.fa";
import { CatalogIcon, ExerciseCardMetadata } from "../../features/exercises/exercise-icons";
import { resolveExerciseMediaAsset } from "../../features/exercises/exerciseMedia";
import { Card } from "../../components/ui";
import { useThemedStyles, type AppTheme } from "../../styles/useThemedStyles";

const filters = {
  category: { title: "بخش بدن", labelGroup: "category", values: EXERCISE_CATEGORIES },
  equipment: { title: "تجهیزات", labelGroup: "equipment", values: EQUIPMENT_VALUES },
} as const;

type Filter = keyof typeof filters;
type FilterValues = Record<Filter, string>;
const emptyFilters: FilterValues = { category: "", equipment: "" };

const bodyAreaIcons = new Map(Object.entries({
  back: "lats", cardio: "cardiovascular system", chest: "pectorals", "lower arms": "forearms", "lower legs": "calves",
  neck: "levator scapulae", shoulders: "delts", "upper arms": "biceps", "upper legs": "quads", waist: "abs",
} satisfies Record<ExerciseCategory, IconValue<"target">>));

function FilterIcon({ filter, value, color }: { filter: Filter; value: string; color: string }) {
  if (filter === "equipment" && value) return <CatalogIcon category="equipment" value={value} size={24} />;
  const target = bodyAreaIcons.get(value);
  if (filter === "category" && target) return <CatalogIcon category="target" value={target} size={24} />;
  return <Ionicons accessible={false} color={color} name={filter === "equipment" ? "barbell-outline" : "body-outline"} size={20} />;
}

interface ExerciseRow {
  exercise: CatalogListItem;
  imageAsset: string | null;
}

function toRow(exercise: CatalogListItem, mediaBaseUrl: string): ExerciseRow {
  return { exercise, imageAsset: resolveExerciseMediaAsset(exercise.image, mediaBaseUrl) };
}

const ExerciseCard = memo(function ExerciseCard({ row, cardWidth }: { row: ExerciseRow; cardWidth?: number }) {
  const [theme, styles] = useThemedStyles(createStyles);
  const router = useRouter();
  const grid = cardWidth !== undefined;
  const { exercise, imageAsset } = row;
  const [failedAsset, setFailedAsset] = useState<string | null>(null);
  const category = getExerciseLabel("category", exercise.category);
  const target = getExerciseLabel("target", exercise.target);
  const equipment = getExerciseLabel("equipment", exercise.equipment);

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${exercise.name}، ${category}، ${target}، ${equipment}`}
      onPress={() => router.push({ pathname: "/exercise/[id]", params: { id: exercise.id } })}
      style={({ pressed }) => [styles.card, grid && [styles.gridCard, { width: cardWidth }], pressed && styles.cardPressed]}
    >
      <View style={[styles.thumbnail, grid && styles.gridThumbnail]}>
        <Ionicons color={theme.colors.primaryText} name="barbell-outline" size={27} />
        {imageAsset && imageAsset !== failedAsset ? (
          <Image
            cachePolicy="disk"
            contentFit="contain"
            onError={() => setFailedAsset(imageAsset)}
            recyclingKey={imageAsset}
            source={imageAsset}
            style={styles.image}
          />
        ) : null}
      </View>
      <View style={[styles.cardCopy, grid && styles.gridCopy]}>
        <Text style={styles.category}>{category}</Text>
        <Text numberOfLines={2} style={styles.cardTitle}>{exercise.name}</Text>
        <ExerciseCardMetadata exercise={exercise} />
      </View>
      {grid ? null : <ForwardChevron accessible={false} color={theme.colors.textSubtle} size={18} />}
    </Pressable>
  );
});

export default function ExercisesScreen() {
  const [theme, styles] = useThemedStyles(createStyles);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selected, setSelected] = useState(emptyFilters);
  const [openFilter, setOpenFilter] = useState<Filter | null>(null);
  const [retry, setRetry] = useState(0);
  const activeFilter = openFilter ? filters[openFilter] : null;
  const hasCriteria = Boolean(search.trim() || selected.category || selected.equipment);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 275);
    return () => clearTimeout(timer);
  }, [search]);

  function clearSearch() {
    setSearch("");
    setDebouncedSearch("");
  }

  function reset() {
    clearSearch();
    setSelected(emptyFilters);
  }

  function selectFilter(value: string) {
    if (!openFilter) return;
    setSelected((current) => ({ ...current, [openFilter]: value }));
    setOpenFilter(null);
  }

  return (
    <SafeAreaView edges={["top"]} style={styles.screen}>
      <View style={styles.container}>
        <Text accessibilityRole="header" style={styles.title}>کتابخانهٔ حرکت‌ها</Text>
        <Card padding="xs" style={styles.controls}>
          <View style={styles.searchBox}>
            <Ionicons color={theme.colors.primaryText} name="search" size={21} />
            <TextInput
              accessibilityLabel="جست‌وجو در تمرین‌ها"
              autoCorrect={false}
              maxLength={100}
              onChangeText={setSearch}
              onSubmitEditing={() => setDebouncedSearch(search.trim())}
              placeholder="نام یا شناسهٔ تمرین"
              placeholderTextColor={theme.colors.textSubtle}
              returnKeyType="search"
              style={styles.searchInput}
              textAlign="right"
              value={search}
            />
            {search.length > 0 ? (
              <Pressable accessibilityRole="button" accessibilityLabel="پاک‌کردن جست‌وجو" onPress={clearSearch} style={styles.iconButton}>
                <Ionicons color={theme.colors.textMuted} name="close-circle" size={20} />
              </Pressable>
            ) : null}
          </View>

          <View style={styles.filterBar}>
            {(Object.keys(filters) as Filter[]).map((filter) => {
              const { labelGroup, title } = filters[filter];
              const active = Boolean(selected[filter]);
              const label = active ? getExerciseLabel(labelGroup, selected[filter]) : title;
              return (
                <Pressable
                  key={filter}
                  accessibilityRole="button"
                  accessibilityLabel={active ? `${title}، ${label}` : title}
                  accessibilityState={{ expanded: openFilter === filter, selected: active }}
                  onPress={() => { Keyboard.dismiss(); setOpenFilter(filter); }}
                  style={[styles.filterButton, active && styles.filterActive]}
                >
                  <FilterIcon filter={filter} value={selected[filter]} color={theme.colors.primaryText} />
                  <Text style={[styles.filterText, active && styles.accentText]}>{label}</Text>
                  <Ionicons name="chevron-down" size={16} color={active ? theme.colors.primaryText : theme.colors.textMuted} />
                </Pressable>
              );
            })}
            {hasCriteria ? (
              <Pressable accessibilityRole="button" accessibilityLabel="پاک‌کردن جست‌وجو و همهٔ فیلترها" onPress={reset} style={styles.textButton}>
                <Text style={styles.accentText}>پاک‌کردن</Text>
              </Pressable>
            ) : null}
          </View>

        </Card>
        <CatalogResults
          key={JSON.stringify([debouncedSearch, selected.category, selected.equipment, retry])}
          search={debouncedSearch}
          selected={selected}
          onReset={reset}
          onRetry={() => setRetry((current) => current + 1)}
        />
      </View>

      {activeFilter && openFilter ? (
        <Modal animationType="slide" transparent onRequestClose={() => setOpenFilter(null)} visible>
          <View style={styles.modalBackdrop}>
            <SafeAreaView accessibilityViewIsModal edges={["bottom"]} style={styles.filterSheet}>
              <View style={styles.sheetHeader}>
                <Text accessibilityRole="header" style={styles.sectionTitle}>{activeFilter.title}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel="بستن فیلتر" onPress={() => setOpenFilter(null)} style={styles.iconButton}>
                  <Ionicons color={theme.colors.text} name="close" size={24} />
                </Pressable>
              </View>
              <ScrollView contentContainerStyle={styles.sheetOptions}>
                {["", ...activeFilter.values].map((value) => {
                  const active = selected[openFilter] === value;
                  const label = value ? getExerciseLabel(activeFilter.labelGroup, value) : "همه";
                  return (
                    <Pressable
                      key={value || "all"}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      onPress={() => selectFilter(value)}
                      style={[styles.option, active && styles.filterActive]}
                    >
                      <View style={styles.optionLabel}>
                        <FilterIcon filter={openFilter} value={value} color={theme.colors.primaryText} />
                        <Text style={[styles.filterText, active && styles.accentText]}>{label}</Text>
                      </View>
                      {active ? <Ionicons color={theme.colors.primaryText} name="checkmark" size={19} /> : null}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </SafeAreaView>
          </View>
        </Modal>
      ) : null}
    </SafeAreaView>
  );
}

type ResultsState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "offline"; rows: ExerciseRow[]; savedCount: number }
  | { status: "ready"; rows: ExerciseRow[]; total: number; offset: number; mediaBaseUrl: string };

function CatalogResults({ search, selected, onReset, onRetry }: {
  search: string;
  selected: FilterValues;
  onReset: () => void;
  onRetry: () => void;
}) {
  const [theme, styles] = useThemedStyles(createStyles);
  const { width, fontScale } = useWindowDimensions();
  const grid = width >= 380 && fontScale <= 1.2;
  const cardWidth = grid ? (Math.min(width, 720) - 2 * theme.spacing.lg - theme.spacing.sm) / 2 : undefined;
  const [results, setResults] = useState<ResultsState>({ status: "loading" });
  const [moreStatus, setMoreStatus] = useState<"idle" | "loading" | "error">("idle");
  const pendingPage = useRef(false);
  const { category, equipment } = selected;
  const hasCriteria = Boolean(search || category || equipment);

  useEffect(() => {
    let active = true;
    Promise.all([loadCatalogRelease(), listCatalogExercises({ search, category, equipment })]).then(
      ([release, page]) => {
        if (!active) return;
        setResults({
          status: "ready",
          rows: page.items.map((item) => toRow(item, release.mediaBaseUrl)),
          total: page.total,
          offset: page.offset + page.items.length,
          mediaBaseUrl: release.mediaBaseUrl,
        });
      },
      (error: unknown) => {
        if (!active) return;
        if (!(error instanceof CatalogUnavailableError)) {
          setResults({ status: "error" });
          return;
        }

        const recent = exerciseDetailCache.recent();
        const terms = exerciseSearchTerms(search);
        const matching = recent.filter(({ exercise }) => (!category || exercise.category === category)
          && (!equipment || exercise.equipment === equipment) && matchesExerciseSearch(exercise, terms));
        setResults({
          status: "offline",
          rows: matching.map(({ exercise, mediaBaseUrl }) => toRow(exercise, mediaBaseUrl)),
          savedCount: recent.length,
        });
      },
    );
    return () => { active = false; };
  }, [search, category, equipment]);

  async function loadMore() {
    if (pendingPage.current || results.status !== "ready" || results.offset >= results.total) return;
    pendingPage.current = true;
    setMoreStatus("loading");
    try {
      const page = await listCatalogExercises({ search, category, equipment, offset: results.offset });
      const seen = new Set(results.rows.map(({ exercise }) => exercise.id));
      const newRows = page.items.filter((item) => !seen.has(item.id)).map((item) => toRow(item, results.mediaBaseUrl));
      setResults({
        ...results,
        rows: [...results.rows, ...newRows],
        total: page.items.length ? page.total : results.offset,
        offset: page.offset + page.items.length,
      });
      setMoreStatus("idle");
    } catch {
      setMoreStatus("error");
    } finally {
      pendingPage.current = false;
    }
  }

  if (results.status === "loading") {
    return (
      <View style={styles.statePanel}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.mutedText}>در حال بارگذاری تمرین‌ها</Text>
      </View>
    );
  }

  if (results.status === "error") {
    return (
      <View style={styles.statePanel}>
        <Text style={styles.sectionTitle}>بارگذاری انجام نشد</Text>
        <Pressable accessibilityRole="button" onPress={onRetry} style={styles.textButton}>
          <Text style={styles.accentText}>تلاش دوباره</Text>
        </Pressable>
      </View>
    );
  }

  const offline = results.status === "offline";
  const count = offline ? results.rows.length : results.total;
  return (
    <FlatList
      key={grid ? "grid" : "list"}
      numColumns={grid ? 2 : 1}
      columnWrapperStyle={grid ? styles.gridRow : undefined}
      contentContainerStyle={styles.list}
      data={results.rows}
      keyExtractor={({ exercise }) => exercise.id}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      renderItem={({ item }) => <ExerciseCard row={item} cardWidth={cardWidth} />}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={(
        <View style={styles.resultHeader}>
          <Text accessibilityLiveRegion="polite" style={styles.resultCount}>
            {count.toLocaleString("fa-IR")} {offline ? "تمرین ذخیره‌شده" : "تمرین"}
          </Text>
          {offline ? (
            <Pressable accessibilityRole="button" onPress={onRetry} style={styles.textButton}>
              <Text style={styles.accentText}>تلاش دوباره</Text>
            </Pressable>
          ) : null}
        </View>
      )}
      ListEmptyComponent={(
        <View style={styles.emptyPanel}>
          <Text style={styles.sectionTitle}>{offline && !results.savedCount ? "تمرینی روی دستگاه ذخیره نشده است" : "تمرینی پیدا نشد"}</Text>
          {hasCriteria && (!offline || results.savedCount > 0) ? (
            <Pressable accessibilityRole="button" onPress={onReset} style={styles.textButton}>
              <Text style={styles.accentText}>پاک‌کردن جست‌وجو و فیلترها</Text>
            </Pressable>
          ) : null}
        </View>
      )}
      ListFooterComponent={!offline && results.offset < results.total ? (
        <Pressable accessibilityRole="button" disabled={moreStatus === "loading"} onPress={() => void loadMore()} style={styles.moreButton}>
          <Text style={styles.accentText}>{moreStatus === "loading" ? "در حال بارگذاری" : moreStatus === "error" ? "تلاش دوباره" : "نمایش بیشتر"}</Text>
        </Pressable>
      ) : null}
    />
  );
}

const createStyles = ({ colors, radius, spacing }: AppTheme) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: {
    flex: 1, width: "100%", maxWidth: 720, alignSelf: "center",
    paddingHorizontal: spacing.lg, paddingTop: spacing.md,
  },
  title: {
    marginBottom: spacing.md,
    color: colors.text, fontFamily: "Vazirmatn_700Bold", fontSize: 30, textAlign: "right", writingDirection: "rtl",
  },
  controls: { marginBottom: spacing.xs },
  searchBox: {
    direction: "ltr", flexDirection: "row-reverse", alignItems: "center", gap: spacing.xs,
    borderRadius: radius.md, paddingRight: spacing.md, backgroundColor: colors.background,
  },
  searchInput: {
    flex: 1, minHeight: 52, paddingLeft: spacing.md, color: colors.text,
    fontFamily: "Vazirmatn_500Medium", fontSize: 16, writingDirection: "rtl",
  },
  iconButton: { width: 48, minHeight: 48, alignItems: "center", justifyContent: "center" },
  filterBar: { direction: "ltr", flexDirection: "row-reverse", flexWrap: "wrap", alignItems: "center", gap: spacing.xs, paddingTop: spacing.xs },
  filterButton: {
    flexDirection: "row-reverse", alignItems: "center", gap: spacing.xs, minHeight: 48, maxWidth: "100%",
    paddingHorizontal: spacing.sm, borderRadius: radius.md, backgroundColor: colors.surfaceRaised,
  },
  filterActive: { backgroundColor: colors.primaryMuted },
  filterText: { flexShrink: 1, color: colors.text, fontFamily: "Vazirmatn_600SemiBold", fontSize: 14, textAlign: "right", writingDirection: "rtl" },
  accentText: { color: colors.primaryText, fontFamily: "Vazirmatn_600SemiBold", fontSize: 14, textAlign: "center", writingDirection: "rtl" },
  textButton: { minHeight: 48, justifyContent: "center", paddingHorizontal: spacing.xs },
  list: { paddingBottom: spacing.md, gap: spacing.xs },
  resultHeader: { direction: "ltr", flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", minHeight: 28 },
  resultCount: { color: colors.textMuted, fontFamily: "Vazirmatn_600SemiBold", fontSize: 13, textAlign: "right", writingDirection: "rtl" },
  card: {
    direction: "ltr", flexDirection: "row-reverse", alignItems: "center", gap: spacing.sm, padding: spacing.sm,
    borderRadius: radius.xl, backgroundColor: colors.surface,
  },
  cardPressed: { backgroundColor: colors.surfaceRaised },
  gridRow: { direction: "ltr", flexDirection: "row-reverse", gap: spacing.sm },
  gridCard: { flexDirection: "column", alignItems: "stretch", padding: spacing.xs },
  gridThumbnail: { width: "100%", height: 110 },
  gridCopy: { flex: 0, paddingHorizontal: spacing.xxs, paddingBottom: spacing.xxs },
  thumbnail: {
    width: 81, height: 81, alignItems: "center", justifyContent: "center",
    overflow: "hidden", borderRadius: radius.md, backgroundColor: colors.surfaceRaised,
  },
  image: { ...StyleSheet.absoluteFillObject },
  cardCopy: { flex: 1, gap: 2 },
  category: { color: colors.primaryText, fontFamily: "Vazirmatn_600SemiBold", fontSize: 12, textAlign: "right", writingDirection: "rtl" },
  cardTitle: { color: colors.text, fontFamily: "Vazirmatn_700Bold", fontSize: 16, textAlign: "right", writingDirection: "rtl" },
  mutedText: { color: colors.textMuted, fontFamily: "Vazirmatn_400Regular", fontSize: 13, textAlign: "right", writingDirection: "rtl" },
  sectionTitle: { color: colors.text, fontFamily: "Vazirmatn_700Bold", fontSize: 18, textAlign: "right", writingDirection: "rtl" },
  statePanel: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.sm },
  emptyPanel: { alignItems: "center", paddingVertical: spacing.xxl, gap: spacing.xs },
  moreButton: {
    alignItems: "center", justifyContent: "center", minHeight: 48, marginVertical: spacing.xs,
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface,
  },
  modalBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: colors.overlay },
  filterSheet: {
    width: "100%", maxWidth: 720, maxHeight: "76%", alignSelf: "center",
    paddingHorizontal: spacing.lg, paddingBottom: spacing.sm, backgroundColor: colors.background,
    borderTopLeftRadius: radius.xxl, borderTopRightRadius: radius.xxl,
  },
  sheetHeader: { direction: "ltr", flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingVertical: spacing.xs },
  sheetOptions: { gap: spacing.xs, paddingBottom: spacing.md },
  optionLabel: { flex: 1, flexDirection: "row-reverse", alignItems: "center", gap: spacing.xs },
  option: {
    direction: "ltr", flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", gap: spacing.sm,
    minHeight: 48, paddingHorizontal: spacing.md, paddingVertical: spacing.xs,
    borderRadius: radius.md, backgroundColor: colors.surface,
  },
});
