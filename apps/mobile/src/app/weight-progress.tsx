import { BackChevron } from "../components/ui/navigation-icons";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useFocusEffect, useRouter } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Polyline } from "react-native-svg";
import type { WeightProgress } from "@gym-app/shared";
import { authenticatedRequest } from "../features/account/account.api";
import { ProfileMetricSlider } from "../features/account/profile-metric-slider";
import { profileMetrics } from "../features/account/profile-form";
import { weightTrend } from "../features/progress/weight-progress";
import { useAppSelector } from "../store";
import { useThemedStyles, type AppTheme } from "../styles/useThemedStyles";

const path = "/users/me/profile/weight";
const numbers = new Intl.NumberFormat("fa-IR");
const signedNumbers = new Intl.NumberFormat("fa-IR", { signDisplay: "exceptZero" });
const dates = new Intl.DateTimeFormat("fa-IR", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" });

export default function WeightProgressScreen() {
  const [theme, styles] = useThemedStyles(createStyles);
  const router = useRouter();
  const user = useAppSelector((state) => state.account.user);

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="بازگشت"
            onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)")}
            style={styles.back}
          >
            <BackChevron accessible={false} color={theme.colors.text} size={24} />
          </Pressable>
          <Text accessibilityRole="header" style={styles.title}>روند وزن</Text>
        </View>
        {user?.phoneVerifiedAt ? <WeightTracker key={user.id} /> : (
          <View style={styles.card}>
            <Text style={styles.body}>برای ثبت وزن، شمارهٔ همراهت را تأیید کن.</Text>
            <AccountLink />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function AccountLink() {
  const [, styles] = useThemedStyles(createStyles);
  return (
    <Link href="/account" asChild>
      <Pressable accessibilityRole="link" style={styles.action}>
        <Text style={styles.actionText}>رفتن به حساب من</Text>
      </Pressable>
    </Link>
  );
}

function WeightTracker() {
  const [theme, styles] = useThemedStyles(createStyles);
  const [progress, setProgress] = useState<WeightProgress | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);

  useFocusEffect(useCallback(() => { setRefresh((count) => count + 1); }, []));

  useEffect(() => {
    if (refresh === 0) return;
    let active = true;
    void authenticatedRequest<WeightProgress>(path, "GET").then(
      (data) => { if (active) { setFailed(false); setProgress(data); setPicked(data.currentWeightKg); } },
      () => { if (active) { setProgress(null); setFailed(true); } },
    );
    return () => { active = false; };
  }, [refresh]);

  function reload() {
    setProgress(null);
    setFailed(false);
    setRefresh((count) => count + 1);
  }

  async function save() {
    if (busy.current || picked === null) return;
    busy.current = true;
    setSaving(true);
    setNotice("");
    try {
      await authenticatedRequest<void>(path, "PUT", { weightKg: picked });
      setNotice("وزن امروز ثبت شد.");
      reload();
    } catch {
      setNotice("ذخیره انجام نشد. دوباره تلاش کن.");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  if (!progress) {
    return (
      <View style={styles.card}>
        {notice ? <Text accessibilityLiveRegion="polite" style={styles.body}>{notice}</Text> : null}
        {failed ? (
          <Pressable accessibilityRole="button" onPress={reload} style={styles.action}>
            <Text style={styles.actionText}>بارگذاری نشد. تلاش دوباره</Text>
          </Pressable>
        ) : <ActivityIndicator color={theme.colors.primary} accessibilityLabel="در حال بارگذاری وزن" />}
      </View>
    );
  }

  const trend = weightTrend(progress.entries);
  return (
    <>
      <View style={styles.card}>
        <Text style={styles.label}>وزن فعلی</Text>
        <Text style={styles.current}>{progress.currentWeightKg === null ? "ثبت نشده" : `${numbers.format(progress.currentWeightKg)} کیلوگرم`}</Text>
        {progress.hasProfile ? (
          <>
            <ProfileMetricSlider label="وزن امروز" unit="کیلوگرم" {...profileMetrics.weightKg} value={picked}
              disabled={saving} onChange={(weight) => { setPicked(weight); setNotice(""); }}
            />
            <Pressable
              accessibilityRole="button" disabled={saving || picked === null}
              onPress={() => void save()} style={[styles.action, (saving || picked === null) && styles.disabled]}
            >
              <Text style={styles.actionText}>{saving ? "در حال ثبت" : "ثبت وزن امروز"}</Text>
            </Pressable>
            {notice ? <Text accessibilityLiveRegion="polite" style={styles.body}>{notice}</Text> : null}
          </>
        ) : (
          <>
            <Text style={styles.body}>برای اولین ثبت وزن، پروفایل تمرینی‌ات را کامل کن.</Text>
            <AccountLink />
          </>
        )}
      </View>
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.label}>تاریخچهٔ وزن</Text>
        {trend ? (
          <>
            <Text style={styles.body}>تغییر از اولین ثبتِ نمایش‌داده‌شده: {signedNumbers.format(trend.change)} کیلوگرم</Text>
            <Svg accessible={false} width="100%" height={112} viewBox="0 0 300 112" preserveAspectRatio="none">
              <Polyline
                points={trend.points.map(({ x, y }) => `${8 + x * 284},${8 + y * 96}`).join(" ")}
                stroke={theme.colors.primaryText} strokeWidth={2} fill="none"
              />
              {trend.points.map(({ day, x, y }) => (
                <Circle key={day} cx={8 + x * 284} cy={8 + y * 96}
                  r={3} fill={theme.colors.primaryText}
                />
              ))}
            </Svg>
            <Text style={styles.body}>کمینه {numbers.format(trend.min)} · بیشینه {numbers.format(trend.max)} کیلوگرم</Text>
          </>
        ) : (
          <Text style={styles.body}>{progress.entries.length ? "برای دیدن روند، وزن را در یک روز دیگر هم ثبت کن." : "هنوز وزنی در تاریخچه ثبت نشده است."}</Text>
        )}
        {progress.entries.map(({ day, weightKg }) => (
          <View key={day} style={styles.entry}>
            <Text style={styles.body}>{dates.format(new Date(`${day}T00:00:00Z`))}</Text>
            <Text style={styles.label}>{numbers.format(weightKg)} کیلوگرم</Text>
          </View>
        ))}
      </View>
    </>
  );
}

const createStyles = ({ colors, radius, spacing }: AppTheme) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 640, alignSelf: "center", padding: spacing.lg, gap: spacing.lg },
  header: { direction: "ltr", flexDirection: "row-reverse", alignItems: "center", gap: spacing.sm },
  back: { width: 48, height: 48, justifyContent: "center", alignItems: "center" },
  title: { color: colors.text, fontSize: 25, fontFamily: "Vazirmatn_700Bold", textAlign: "right", writingDirection: "rtl" },
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.xl, padding: spacing.md, gap: spacing.sm },
  label: { color: colors.text, fontSize: 15, fontFamily: "Vazirmatn_700Bold", textAlign: "right", writingDirection: "rtl" },
  body: { color: colors.textMuted, fontFamily: "Vazirmatn_400Regular", textAlign: "right", writingDirection: "rtl" },
  current: { color: colors.primaryText, fontSize: 28, fontFamily: "Vazirmatn_700Bold", textAlign: "right", writingDirection: "rtl" },
  action: { minHeight: 48, padding: spacing.sm, alignItems: "center", justifyContent: "center", borderRadius: radius.md, backgroundColor: colors.primary },
  actionText: { color: colors.onPrimary, fontFamily: "Vazirmatn_700Bold", textAlign: "center" },
  disabled: { opacity: 0.55 },
  entry: { direction: "ltr", flexDirection: "row-reverse", flexWrap: "wrap", justifyContent: "space-between", gap: spacing.xs, paddingTop: spacing.sm, borderTopWidth: 1, borderColor: colors.border },
});
