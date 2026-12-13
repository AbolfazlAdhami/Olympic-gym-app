import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View, ScrollView } from "react-native";
import { Image } from "expo-image";
import Ionicons from "@expo/vector-icons/Ionicons";
import { SafeAreaView } from "react-native-safe-area-context";
import { EQUIPMENT_VALUES, EXERCISE_CATEGORIES } from "@gym-app/shared";
import type { Equipment, ExerciseCategory } from "@gym-app/shared";
import { getDatabase } from "../../database/client";
import { listExercises, type ExerciseListItem as RepositoryExerciseListItem } from "../../database/exerciseRepository";
import { resolveExerciseMediaAsset } from "../../features/exercises/exerciseMedia";
import { useThemedStyles, type AppTheme } from "../../styles/useThemedStyles";
import { useRouter } from "expo-router";
import { getExerciseLabel } from "../../features/exercises/exercise-labels.fa";

type CategoryFilter = "all" | ExerciseCategory;

const CATEGORY_FILTERS: readonly { value: CategoryFilter; label: string }[] = [{ value: "all", label: "همه" }, ...EXERCISE_CATEGORIES.map((value) => ({ value, label: getExerciseLabel("category", value) }))];

type EquipmentFilter = "all" | Equipment;

const EQUIPMENT_FILTERS: readonly { value: EquipmentFilter; label: string }[] = [{ value: "all", label: "همهٔ تجهیزات" }, ...EQUIPMENT_VALUES.map((value) => ({ value, label: getExerciseLabel("equipment", value) }))];

interface ExerciseListItem extends RepositoryExerciseListItem {
  imageAsset: string | null;
}

interface ExerciseCardProps {
  item: ExerciseListItem;
}

const ExerciseCard = memo(function ExerciseCard({ item }: ExerciseCardProps) {
  const [theme, styles] = useThemedStyles(createStyles);
  const router = useRouter();
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Pressable
      accessibilityHint="نمایش جزئیات و نحوهٔ اجرای تمرین"
      accessibilityLabel={`جزئیات تمرین ${item.name}`}
      accessibilityRole="button"
      onPress={() => router.push({ pathname: "/exercise/[id]", params: { id: item.id } })}
      style={({ pressed }) => [styles.exerciseCard, pressed && styles.exerciseCardPressed]}
    >
      {item.imageAsset !== null && !imageFailed ? (
        <Image accessibilityLabel={`تصویر ${item.name}`} cachePolicy="disk" contentFit="cover" onError={() => setImageFailed(true)} source={item.imageAsset} style={styles.exerciseImage} transition={180} />
      ) : (
        <View accessibilityLabel="تصویر تمرین در دسترس نیست" style={styles.imageFallback}>
          <Ionicons color={theme.colors.primary} name="barbell-outline" size={26} />
        </View>
      )}

      <View style={styles.exerciseContent}>
        <Text numberOfLines={2} style={styles.exerciseName}>
          {item.name}
        </Text>

        <View style={styles.metadataRow}>
          <Text numberOfLines={1} style={styles.metadataText}>
            {getExerciseLabel("category", item.category)}
          </Text>
          <View style={styles.metadataDot} />
          <Text numberOfLines={1} style={styles.metadataText}>
            {getExerciseLabel("target", item.target)}
          </Text>
        </View>

        <Text numberOfLines={1} style={styles.equipmentText}>
          {getExerciseLabel("equipment", item.equipment)}
        </Text>
      </View>
    </Pressable>
  );
});

export default function ExercisesScreen() {
  const [theme, styles] = useThemedStyles(createStyles);
  const [exercises, setExercises] = useState<ExerciseListItem[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("all");
  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentFilter>("all");

  useEffect(() => {
    let isMounted = true;

    async function loadExercises(): Promise<void> {
      setIsLoading(true);
      setHasError(false);

      try {
        const database = await getDatabase();
        const rows = await listExercises(database);

        const items: ExerciseListItem[] = rows.map((row) => ({
          ...row,
          imageAsset: resolveExerciseMediaAsset(row.image),
        }));
        if (isMounted) {
          setExercises(items);
        }
      } catch (error: unknown) {
        console.error("Exercise list could not be loaded.", error);

        if (isMounted) {
          setHasError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadExercises();

    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const filteredExercises = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();

    return exercises.filter((exercise) => {
      const searchableValues = [
        exercise.name,
        exercise.category,
        exercise.bodyPart,
        exercise.target,
        exercise.muscleGroup,
        getExerciseLabel("category", exercise.category),
        getExerciseLabel("body_part", exercise.bodyPart),
        getExerciseLabel("target", exercise.target),
        getExerciseLabel("muscle", exercise.muscleGroup),
        getExerciseLabel("equipment", exercise.equipment),
      ]
        .join(" ")
        .toLocaleLowerCase();
      const matchesSearch = normalizedSearch.length === 0 || searchableValues.includes(normalizedSearch);
      const matchesCategory = selectedCategory === "all" || exercise.category === selectedCategory;

      const matchesEquipment = selectedEquipment === "all" || exercise.equipment === selectedEquipment;

      return matchesSearch && matchesCategory && matchesEquipment;
    });
  }, [exercises, search, selectedCategory, selectedEquipment]);

  const renderExercise = useCallback(({ item }: { item: ExerciseListItem }) => <ExerciseCard item={item} />, []);

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>تمرین‌ها</Text>
          <Text style={styles.subtitle}>حرکت موردنظرت را در میان تمرین‌های فارسی پیدا کن.</Text>
        </View>

        <TextInput
          accessibilityLabel="جست‌وجو در تمرین‌ها"
          onChangeText={setSearch}
          placeholder="جست‌وجوی حرکت یا دسته"
          placeholderTextColor={theme.colors.textSubtle}
          returnKeyType="search"
          style={styles.searchInput}
          textAlign="right"
          value={search}
        />
        <View>
          <ScrollView contentContainerStyle={styles.categoryFilters} horizontal showsHorizontalScrollIndicator={false}>
            {CATEGORY_FILTERS.map((filter) => {
              const isSelected = selectedCategory === filter.value;

              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  key={filter.value}
                  onPress={() => setSelectedCategory(filter.value)}
                  style={[styles.categoryFilter, isSelected && styles.categoryFilterSelected]}
                >
                  <Text style={[styles.categoryFilterText, isSelected && styles.categoryFilterTextSelected]}>{filter.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <ScrollView contentContainerStyle={styles.categoryFilters} horizontal showsHorizontalScrollIndicator={false}>
            {EQUIPMENT_FILTERS.map((filter) => {
              const isSelected = selectedEquipment === filter.value;

              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  key={filter.value}
                  onPress={() => setSelectedEquipment(filter.value)}
                  style={[styles.categoryFilter, isSelected && styles.categoryFilterSelected]}
                >
                  <Text style={[styles.categoryFilterText, isSelected && styles.categoryFilterTextSelected]}>{filter.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
        {isLoading ? (
          <View style={styles.stateContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.stateText}>در حال بارگذاری تمرین‌ها</Text>
          </View>
        ) : hasError ? (
          <View style={styles.stateContainer}>
            <Text style={styles.stateTitle}>بارگذاری انجام نشد</Text>
            <Text style={styles.stateText}>دوباره تلاش کنید. اطلاعات تمرین‌ها به‌صورت محلی نگهداری می‌شوند.</Text>
            <Pressable accessibilityRole="button" onPress={() => setReloadKey((current) => current + 1)} style={styles.retryButton}>
              <Text style={styles.retryButtonText}>تلاش دوباره</Text>
            </Pressable>
          </View>
        ) : filteredExercises.length === 0 ? (
          <View style={styles.stateContainer}>
            <Text style={styles.stateTitle}>تمرینی پیدا نشد</Text>
            <Text style={styles.stateText}>عبارت جست‌وجو را تغییر دهید و دوباره امتحان کنید.</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setSearch("");
                setSelectedCategory("all");
                setSelectedEquipment("all");
              }}
              style={styles.retryButton}
            >
              <Text style={styles.retryButtonText}>پاک‌کردن جست‌وجو و فیلترها</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            contentContainerStyle={styles.listContent}
            data={filteredExercises}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={10}
            maxToRenderPerBatch={8}
            windowSize={7}
            showsVerticalScrollIndicator={false}
            renderItem={renderExercise}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.lg,
  },
  header: {
    marginBottom: theme.spacing.lg,
  },
  eyebrow: {
    color: theme.colors.primaryText,
    fontFamily: "Vazirmatn_600SemiBold",
    fontSize: theme.typography.caption.fontSize,
    textAlign: "right",
    writingDirection: "rtl",
  },
  title: {
    marginTop: theme.spacing.xs,
    color: theme.colors.text,
    fontFamily: "Vazirmatn_700Bold",
    fontSize: theme.typography.display.fontSize,
    lineHeight: theme.typography.display.lineHeight,
    textAlign: "right",
    writingDirection: "rtl",
  },
  subtitle: {
    marginTop: theme.spacing.xs,
    color: theme.colors.textMuted,
    fontFamily: "Vazirmatn_400Regular",
    fontSize: theme.typography.small.fontSize,
    lineHeight: theme.typography.small.lineHeight,
    textAlign: "right",
    writingDirection: "rtl",
  },
  searchInput: {
    minHeight: 52,
    marginBottom: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text,
    fontFamily: "Vazirmatn_400Regular",
    fontSize: theme.typography.small.fontSize,
    writingDirection: "rtl",
  },
  listContent: {
    paddingBottom: theme.spacing.xl,
  },
  exerciseCard: {
    flexDirection: "row-reverse",
    alignItems: "center",
    marginBottom: theme.spacing.sm,
    padding: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
  },
  exerciseCardPressed: {
    borderColor: theme.colors.primary,
    opacity: 0.82,
  },
  exerciseImage: {
    width: 82,
    height: 82,
    marginLeft: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceRaised,
  },
  imageFallback: {
    width: 82,
    height: 82,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceRaised,
  },
  exerciseContent: {
    flex: 1,
    alignItems: "flex-end",
  },
  exerciseName: {
    alignSelf: "stretch",
    color: theme.colors.text,
    fontFamily: "Vazirmatn_600SemiBold",
    fontSize: theme.typography.small.fontSize,
    lineHeight: theme.typography.small.lineHeight,
    textAlign: "right",
    writingDirection: "rtl",
  },
  metadataRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    alignSelf: "stretch",
    marginTop: theme.spacing.xs,
  },
  metadataText: {
    flexShrink: 1,
    color: theme.colors.textMuted,
    fontFamily: "Vazirmatn_400Regular",
    fontSize: theme.typography.caption.fontSize,
    writingDirection: "rtl",
  },
  metadataDot: {
    width: 4,
    height: 4,
    marginHorizontal: theme.spacing.xs,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primary,
  },
  equipmentText: {
    alignSelf: "stretch",
    marginTop: theme.spacing.xs,
    color: theme.colors.textSubtle,
    fontFamily: "Vazirmatn_400Regular",
    fontSize: theme.typography.caption.fontSize,
    textAlign: "right",
    writingDirection: "rtl",
  },
  stateContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.xl,
  },
  stateTitle: {
    color: theme.colors.text,
    fontFamily: "Vazirmatn_600SemiBold",
    fontSize: theme.typography.subtitle.fontSize,
    textAlign: "center",
    writingDirection: "rtl",
  },
  stateText: {
    marginTop: theme.spacing.sm,
    color: theme.colors.textMuted,
    fontFamily: "Vazirmatn_400Regular",
    fontSize: theme.typography.small.fontSize,
    lineHeight: theme.typography.small.lineHeight,
    textAlign: "center",
    writingDirection: "rtl",
  },
  retryButton: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    marginTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
  },
  retryButtonText: {
    color: theme.colors.onPrimary,
    fontFamily: "Vazirmatn_600SemiBold",
    fontSize: theme.typography.small.fontSize,
  },

  categoryFilters: {
    flexDirection: "row-reverse",
    paddingBottom: theme.spacing.md,
  },
  categoryFilter: {
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
  },
  categoryFilterSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary,
  },
  categoryFilterText: {
    color: theme.colors.textMuted,
    fontFamily: "Vazirmatn_500Medium",
    fontSize: theme.typography.caption.fontSize,
  },
  categoryFilterTextSelected: {
    color: theme.colors.onPrimary,
  },
});
