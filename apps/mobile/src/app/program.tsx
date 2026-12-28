import { BackChevron } from "../components/ui/navigation-icons";
import { useEffect, useRef, useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Link, useRouter } from "expo-router";
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PROGRAM_LIMITS } from "@gym-app/shared";
import { listCatalogExercises, type CatalogListItem } from "../features/exercises/catalog.api";
import { getExerciseLabel } from "../features/exercises/exercise-labels.fa";
import { loadMemberProgram, saveMemberProgram } from "../features/programs/member-program.api";
import { programFormRows, programPayload, type ProgramRow } from "../features/programs/program-form";
import { useAppSelector } from "../store";
import { useThemedStyles, type AppTheme } from "../styles/useThemedStyles";

const days = Array.from({ length: PROGRAM_LIMITS.days }, (_, index) => index + 1);

export default function ProgramScreen() {
  const [theme, styles] = useThemedStyles(createStyles);
  const user = useAppSelector((state) => state.account.user);
  const router = useRouter();

  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Pressable accessibilityLabel="بازگشت" accessibilityRole="button" onPress={() => (router.canGoBack() ? router.back() : router.replace("/(tabs)"))} style={styles.iconButton}>
            <BackChevron accessible={false} size={23} color={theme.colors.text} />
          </Pressable>
          <Text accessibilityRole="header" style={styles.title}>
            برنامهٔ تمرینی من
          </Text>
        </View>

        {user?.phoneVerifiedAt ? (
          <ProgramEditor key={user.id} />
        ) : (
          <View style={styles.statePanel}>
            <Text style={styles.body}>برای ساخت و ذخیرهٔ برنامه، شمارهٔ همراهت را تأیید کن.</Text>
            <Link href="/account" asChild>
              <Pressable accessibilityRole="link" style={styles.primary}>
                <Text style={styles.primaryText}>رفتن به حساب من</Text>
              </Pressable>
            </Link>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

function ProgramEditor() {
  const [theme, styles] = useThemedStyles(createStyles);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [retry, setRetry] = useState(0);
  const [title, setTitle] = useState("");
  const [rows, setRows] = useState<ProgramRow[]>([]);
  const [day, setDay] = useState(1);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error: boolean }>();
  const savePending = useRef(false);

  useEffect(() => {
    let active = true;
    void loadMemberProgram().then(
      (saved) => {
        if (!active) return;
        setTitle(saved?.title ?? "");
        const savedRows = programFormRows(saved);
        setRows(savedRows);
        setDay(savedRows.length ? Math.min(...savedRows.map((row) => row.day)) : 1);
        setStatus("ready");
      },
      () => {
        if (active) setStatus("error");
      },
    );
    return () => {
      active = false;
    };
  }, [retry]);

  async function save() {
    if (savePending.current) return;
    const payload = programPayload(title, rows);
    if (typeof payload === "string") {
      setNotice({ text: payload, error: true });
      return;
    }

    savePending.current = true;
    setSaving(true);
    setNotice(undefined);
    try {
      const saved = await saveMemberProgram(payload);
      setTitle(saved.title);
      setRows(programFormRows(saved));
      setNotice({ text: "برنامه در حسابت ذخیره شد.", error: false });
    } catch {
      setNotice({ text: "برنامه ذخیره نشد. دوباره تلاش کن.", error: true });
    } finally {
      savePending.current = false;
      setSaving(false);
    }
  }

  const dayRows = rows.filter((row) => row.day === day);
  function addExercise(item: CatalogListItem) {
    setRows((current) => {
      if (current.length >= PROGRAM_LIMITS.exercises || current.some((row) => row.day === day && row.exerciseId === item.id)) return current;
      return [...current, { exerciseId: item.id, name: item.name, day, sets: "", reps: "" }];
    });
    setNotice(undefined);
    setPickerOpen(false);
  }

  if (status !== "ready") {
    return (
      <View style={styles.statePanel}>
        {status === "loading" ? (
          <ActivityIndicator accessibilityLabel="بارگذاری برنامه" color={theme.colors.primary} />
        ) : (
          <>
            <Text style={styles.body}>برنامه بارگذاری نشد.</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setStatus("loading");
                setRetry((value) => value + 1);
              }}
              style={styles.secondary}
            >
              <Text style={styles.link}>تلاش دوباره</Text>
            </Pressable>
          </>
        )}
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "android" ? "height" : undefined} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.editor} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}>
        <Text style={styles.label}>نام برنامه</Text>
        <TextInput
          accessibilityLabel="نام برنامه"
          editable={!saving}
          maxLength={PROGRAM_LIMITS.title}
          onChangeText={(value) => {
            setTitle(value);
            setNotice(undefined);
          }}
          value={title}
          placeholder="مثلاً برنامهٔ این هفته"
          placeholderTextColor={theme.colors.textSubtle}
          style={styles.input}
        />

        <Text style={styles.label}>روز تمرین</Text>
        <View style={styles.days}>
          {days.map((value) => (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityLabel={`روز ${value.toLocaleString("fa-IR")}`}
              accessibilityState={{ selected: day === value }}
              onPress={() => setDay(value)}
              style={[styles.day, day === value && styles.daySelected]}
            >
              <Text style={day === value ? styles.primaryText : styles.link}>{value.toLocaleString("fa-IR")}</Text>
            </Pressable>
          ))}
        </View>

        {dayRows.map((row) => (
          <View key={row.exerciseId} style={styles.exercise}>
            <View style={styles.exerciseHeader}>
              <Text style={styles.exerciseName}>{row.name}</Text>
              <Pressable
                accessibilityLabel={`حذف ${row.name}`}
                accessibilityRole="button"
                disabled={saving}
                onPress={() => {
                  setRows((current) => current.filter((item) => item.day !== day || item.exerciseId !== row.exerciseId));
                  setNotice(undefined);
                }}
                style={styles.iconButton}
              >
                <Ionicons name="trash-outline" size={20} color={theme.colors.textMuted} />
              </Pressable>
            </View>
            <View style={styles.days}>
              {(["sets", "reps"] as const).map((field) => {
                const label = field === "sets" ? "ست" : "تکرار";
                return (
                  <View key={field} style={styles.flex}>
                    <Text style={styles.body}>{label}</Text>
                    <TextInput
                      accessibilityLabel={`${label}، ${row.name}`}
                      inputMode="numeric"
                      editable={!saving}
                      value={row[field]}
                      maxLength={3}
                      style={styles.input}
                      onChangeText={(value) => {
                        setRows((current) => current.map((item) => (item.day === day && item.exerciseId === row.exerciseId ? { ...item, [field]: value } : item)));
                        setNotice(undefined);
                      }}
                    />
                  </View>
                );
              })}
            </View>
          </View>
        ))}

        <Pressable accessibilityRole="button" disabled={saving || rows.length >= PROGRAM_LIMITS.exercises} onPress={() => setPickerOpen(true)} style={styles.secondary}>
          <Text style={styles.link}>{rows.length >= PROGRAM_LIMITS.exercises ? "به سقف تعداد حرکت‌ها رسیدی" : "افزودن حرکت"}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" disabled={saving} onPress={() => void save()} style={[styles.primary, saving && styles.disabled]}>
          <Text style={styles.primaryText}>{saving ? "در حال ذخیره" : "ذخیرهٔ برنامه"}</Text>
        </Pressable>
        {notice ? (
          <Text accessibilityLiveRegion="polite" style={[styles.body, notice.error && styles.error]}>
            {notice.text}
          </Text>
        ) : null}
      </ScrollView>

      {pickerOpen ? <ExercisePicker existingIds={dayRows.map((row) => row.exerciseId)} onPick={addExercise} onClose={() => setPickerOpen(false)} /> : null}
    </KeyboardAvoidingView>
  );
}

function ExercisePicker({ existingIds, onPick, onClose }: { existingIds: readonly string[]; onPick: (item: CatalogListItem) => void; onClose: () => void }) {
  const [theme, styles] = useThemedStyles(createStyles);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<{ query: string; items: CatalogListItem[]; error: boolean }>();
  const [retry, setRetry] = useState(0);
  const query = search.trim();
  const current = results?.query === query ? results : undefined;

  useEffect(() => {
    let active = true;
    const timer = setTimeout(
      () => {
        void listCatalogExercises({ search: query }).then(
          (page) => {
            if (active) setResults({ query, items: page.items, error: false });
          },
          () => {
            if (active) setResults({ query, items: [], error: true });
          },
        );
      },
      query ? 250 : 0,
    );
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, retry]);

  return (
    <Modal animationType="slide" onRequestClose={onClose} visible>
      <SafeAreaView style={styles.page}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Pressable accessibilityLabel="بستن" accessibilityRole="button" onPress={onClose} style={styles.iconButton}>
              <Ionicons name="close" size={24} color={theme.colors.text} />
            </Pressable>
            <Text accessibilityRole="header" style={styles.title}>
              انتخاب حرکت
            </Text>
          </View>
          <TextInput
            accessibilityLabel="جست‌وجوی حرکت"
            autoCorrect={false}
            maxLength={100}
            onChangeText={setSearch}
            value={search}
            placeholder="نام یا شناسهٔ حرکت"
            placeholderTextColor={theme.colors.textSubtle}
            style={styles.input}
          />
          {!current ? (
            <ActivityIndicator accessibilityLabel="بارگذاری حرکت‌ها" color={theme.colors.primary} style={styles.statePanel} />
          ) : current.error ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setResults(undefined);
                setRetry((value) => value + 1);
              }}
              style={styles.secondary}
            >
              <Text style={styles.link}>بارگذاری نشد. تلاش دوباره</Text>
            </Pressable>
          ) : (
            <FlatList
              data={current.items}
              keyExtractor={(item) => item.id}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.editor}
              ListEmptyComponent={<Text style={styles.body}>حرکتی پیدا نشد.</Text>}
              renderItem={({ item }) => {
                const exists = existingIds.includes(item.id);
                return (
                  <Pressable accessibilityRole="button" disabled={exists} onPress={() => onPick(item)} style={[styles.exercise, exists && styles.disabled]}>
                    <Text style={styles.label}>{item.name}</Text>
                    <Text style={styles.body}>{exists ? "در این روز اضافه شده" : getExerciseLabel("equipment", item.equipment)}</Text>
                  </Pressable>
                );
              }}
            />
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const createStyles = ({ colors, spacing, radius }: AppTheme) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.background },
    flex: { flex: 1 },
    content: { flex: 1, width: "100%", maxWidth: 680, alignSelf: "center", paddingHorizontal: spacing.lg },
    header: { direction: "ltr", flexDirection: "row-reverse", alignItems: "center", gap: spacing.sm, paddingVertical: spacing.xs },
    title: { flexShrink: 1, color: colors.text, fontSize: 24, fontFamily: "Vazirmatn_700Bold", textAlign: "right", writingDirection: "rtl" },
    editor: { gap: spacing.sm, paddingVertical: spacing.md },
    label: { color: colors.text, fontSize: 15, fontFamily: "Vazirmatn_700Bold", textAlign: "right", writingDirection: "rtl" },
    body: { color: colors.textMuted, fontSize: 14, fontFamily: "Vazirmatn_400Regular", textAlign: "right", writingDirection: "rtl" },
    error: { color: colors.danger },
    input: {
      minHeight: 48,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      color: colors.text,
      backgroundColor: colors.surface,
      fontSize: 16,
      fontFamily: "Vazirmatn_500Medium",
      textAlign: "right",
      writingDirection: "rtl",
    },
    days: { direction: "ltr", flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.xs },
    day: { minWidth: 44, minHeight: 44, justifyContent: "center", alignItems: "center", borderRadius: radius.md, backgroundColor: colors.surface },
    daySelected: { backgroundColor: colors.primary },
    exercise: {
      gap: spacing.xs,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
    },
    exerciseHeader: { direction: "ltr", flexDirection: "row-reverse", alignItems: "center", gap: spacing.xs },
    exerciseName: { flex: 1, color: colors.text, fontSize: 15, fontFamily: "Vazirmatn_700Bold", textAlign: "right", writingDirection: "rtl" },
    iconButton: { width: 48, minHeight: 48, justifyContent: "center", alignItems: "center" },
    statePanel: { alignItems: "center", justifyContent: "center", gap: spacing.md, paddingVertical: spacing.xxl },
    primary: { minHeight: 48, justifyContent: "center", alignItems: "center", padding: spacing.sm, borderRadius: radius.md, backgroundColor: colors.primary },
    secondary: { minHeight: 48, justifyContent: "center", alignItems: "center", padding: spacing.sm, borderRadius: radius.md, backgroundColor: colors.primaryMuted },
    primaryText: { color: colors.onPrimary, fontFamily: "Vazirmatn_700Bold", textAlign: "center", writingDirection: "rtl" },
    link: { color: colors.primaryText, fontFamily: "Vazirmatn_700Bold", textAlign: "center", writingDirection: "rtl" },
    disabled: { opacity: 0.6 },
  });
