import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { loadAccountProfile, requestPhoneVerification, saveAccountProfile, type AccountProfile, type ProfileInput } from "../features/account/account.api";
import { logIn, logOut, verifyPhone } from "../features/account/account.slice";
import { useAppDispatch, useAppSelector } from "../store";
import { useThemedStyles, type AppTheme } from "../styles/useThemedStyles";

export default function AccountScreen({ initialMode = "login" }: { initialMode?: "signup" | "login" }) {
  const [theme, styles] = useThemedStyles(createStyles);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, status } = useAppSelector((state) => state.account);
  const mode = initialMode;
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [experience, setExperience] = useState<ProfileInput["experience"]>("beginner");
  const [goal, setGoal] = useState<ProfileInput["goal"]>("muscle_gain");

  useEffect(() => {
    if (!user?.phoneVerifiedAt) return;
    let active = true;
    void loadAccountProfile()
      .then((saved) => {
        if (!active || !saved) return;
        setProfile(saved);
        setName(saved.name);
        setAge(String(saved.age));
        setHeightCm(String(saved.heightCm));
        setExperience(saved.experience);
        setGoal(saved.goal);
      })
      .catch(() => {
        if (active) setError("پروفایل بارگذاری نشد؛ دوباره تلاش کنید.");
      });
    return () => {
      active = false;
    };
  }, [user?.id, user?.phoneVerifiedAt]);

  async function submit(): Promise<void> {
    if (mode === "signup" && password !== confirmPassword) {
      setError("رمز عبور و تکرار آن یکسان نیستند.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const account = await dispatch(logIn({ mode, phone, password })).unwrap();
      setPassword("");
      setConfirmPassword("");
      if (mode === "signup" && !account.phoneVerifiedAt) await requestPhoneVerification();
      if (account.phoneVerifiedAt) router.replace("/(tabs)");
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : "ورود انجام نشد.");
    } finally {
      setBusy(false);
    }
  }

  async function sendCode(): Promise<void> {
    setBusy(true);
    setError("");
    try {
      await requestPhoneVerification();
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : "ارسال کد انجام نشد.");
    } finally {
      setBusy(false);
    }
  }

  async function confirmCode(): Promise<void> {
    setBusy(true);
    setError("");
    try {
      await dispatch(verifyPhone(code)).unwrap();
      setCode("");
      router.replace("/(tabs)");
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : "کد تأیید نشد.");
    } finally {
      setBusy(false);
    }
  }

  async function saveProfile(): Promise<void> {
    setBusy(true);
    setError("");
    const digits = (value: string) => value.replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660));
    try {
      const saved = await saveAccountProfile({ name, age: Number(digits(age)), heightCm: Number(digits(heightCm)), experience, goal });
      setProfile(saved);
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : "ذخیرهٔ اطلاعات انجام نشد.");
    } finally {
      setBusy(false);
    }
  }

  async function logout(): Promise<void> {
    setBusy(true);
    setError("");
    try {
      await dispatch(logOut()).unwrap();
      setProfile(null);
      setCode("");
      router.replace("/login");
    } catch {
      setError("خروج انجام نشد. دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.page} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.topBar}>
          <Pressable accessibilityRole="button" accessibilityLabel="بازگشت" onPress={() => router.canGoBack() ? router.back() : router.replace(user?.phoneVerifiedAt ? "/(tabs)" : "/login")} style={styles.back}>
            <Ionicons name="arrow-forward" size={20} color={theme.colors.text} />
          </Pressable>
          <Text style={styles.brand}>OLYMPIC<Text style={styles.brandDot}>.</Text></Text>
        </View>
        <View style={styles.heading}>
          <View style={styles.badge}><Ionicons name={user ? "person-outline" : "flash-outline"} size={16} color={theme.colors.primaryText} /><Text style={styles.badgeText}>{user ? "فضای شخصی" : "شروع یک مسیر تازه"}</Text></View>
          <Text style={styles.title}>{user ? (user.phoneVerifiedAt ? "پروفایل تمرینت" : "تأیید شمارهٔ همراه") : mode === "login" ? "خوش برگشتی!" : "به جمع ما بیا"}</Text>
          <Text style={styles.description}>{user ? (user.phoneVerifiedAt ? "اطلاعاتت را کامل کن تا تمرین‌ها برای تو شخصی‌تر شوند." : "یک قدم تا تکمیل حساب مانده است.") : mode === "login" ? "با شمارهٔ همراه و رمز عبورت وارد شو و ادامه بده." : "حسابت را بساز و تمرین را با یک شروع قوی پیش ببر."}</Text>
        </View>
        {busy || status === "loading" ? (
          <ActivityIndicator color={theme.colors.primary} />
        ) : user && !user.phoneVerifiedAt ? (
          <View style={styles.panel}>
            <View style={styles.step}><Text style={styles.stepText}>مرحله ۰۲ / ۰۳</Text><Ionicons name="shield-checkmark-outline" size={20} color={theme.colors.primary} /></View>
            <Text style={styles.text}>شماره: {user.phoneE164}</Text>
            <Text style={styles.description}>کد تأیید آزمایشی در ترمینال API نمایش داده می‌شود و ۱۰ دقیقه اعتبار دارد.</Text>
            <Input
              accessibilityLabel="کد تأیید شش‌رقمی"
              keyboardType="number-pad"
              maxLength={6}
              onChangeText={setCode}
              placeholder="کد تأیید"
              placeholderTextColor={theme.colors.textSubtle}
              inputStyle={styles.inputText}
              variant="outline"
              value={code}
            />
            <Button disabled={busy || code.length !== 6} onPress={() => void confirmCode()}>تأیید شماره</Button>
            <Pressable accessibilityRole="button" onPress={() => void sendCode()}>
              <Text style={styles.link}>دریافت کد جدید</Text>
            </Pressable>
            <Button variant="outline" disabled={busy} onPress={() => void logout()}>خروج از حساب</Button>
          </View>
        ) : user ? (
          <View style={styles.panel}>
            <View style={styles.step}><Text style={styles.stepText}>مرحله ۰۳ / ۰۳</Text><Ionicons name="fitness-outline" size={20} color={theme.colors.primary} /></View>
            <Text style={styles.text}>شمارهٔ تأییدشده: {user.phoneE164}</Text>
            <Text style={styles.description}>{profile ? "اطلاعات ثبت‌شده؛ می‌توانی ویرایش کنی." : "اطلاعات اولیه‌ات را کامل کن."}</Text>
            <Text style={styles.fieldLabel}>نام</Text>
            <Input accessibilityLabel="نام" onChangeText={setName} placeholder="اسم" inputStyle={styles.inputText} variant="outline" value={name} />
            <Text style={styles.fieldLabel}>سن و قد</Text>
            <Input accessibilityLabel="سن" keyboardType="number-pad" onChangeText={setAge} placeholder="سن" inputStyle={styles.inputText} variant="outline" value={age} />
            <Input accessibilityLabel="قد به سانتی‌متر" keyboardType="number-pad" onChangeText={setHeightCm} placeholder="قد (سانتی‌متر)" inputStyle={styles.inputText} variant="outline" value={heightCm} />
            <Text style={styles.text}>سابقهٔ تمرین</Text>
            {(
              [
                ["beginner", "تازه‌کار"],
                ["intermediate", "متوسط"],
                ["advanced", "پیشرفته"],
              ] as const
            ).map(([value, label]) => (
              <Pressable key={value} style={[styles.choice, experience === value && styles.choiceSelected]} accessibilityRole="radio" accessibilityState={{ selected: experience === value }} onPress={() => setExperience(value)}>
                <Text style={[styles.choiceText, experience === value && styles.choiceTextSelected]}>
                  {experience === value ? "✓ " : ""}
                  {label}
                </Text>
              </Pressable>
            ))}
            <Text style={styles.text}>هدف تمرین</Text>
            {(
              [
                ["muscle_gain", "عضله‌سازی"],
                ["fat_loss", "کاهش چربی"],
                ["strength", "افزایش قدرت"],
                ["general_fitness", "تناسب اندام"],
              ] as const
            ).map(([value, label]) => (
              <Pressable key={value} style={[styles.choice, goal === value && styles.choiceSelected]} accessibilityRole="radio" accessibilityState={{ selected: goal === value }} onPress={() => setGoal(value)}>
                <Text style={[styles.choiceText, goal === value && styles.choiceTextSelected]}>
                  {goal === value ? "✓ " : ""}
                  {label}
                </Text>
              </Pressable>
            ))}
            <Button disabled={busy} onPress={() => void saveProfile()}>ذخیرهٔ اطلاعات</Button>
            <Pressable accessibilityRole="button" onPress={() => void logout()}>
              <Text style={styles.link}>خروج از حساب</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.panel}>
            <View style={styles.step}><Text style={styles.stepText}>مرحله ۰۱ / ۰۳</Text><Ionicons name="lock-closed-outline" size={20} color={theme.colors.primary} /></View>
            <Text style={styles.fieldLabel}>شمارهٔ همراه</Text>
            <Input accessibilityLabel="شمارهٔ موبایل" autoComplete="tel" keyboardType="phone-pad" onChangeText={setPhone} placeholder="۰۹۱۲۳۴۵۶۷۸۹" inputStyle={styles.inputText} variant="outline" value={phone} />
            <Text style={styles.fieldLabel}>رمز عبور</Text>
            <Input
              accessibilityLabel="رمز عبور"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              onChangeText={setPassword}
              placeholder="رمز عبور (حداقل ۱۲ نویسه)"
              inputStyle={styles.inputText}
              variant="outline"
              secureTextEntry
              value={password}
            />
            {mode === "signup" ? <><Text style={styles.fieldLabel}>تکرار رمز عبور</Text><Input
              accessibilityLabel="تکرار رمز عبور"
              autoComplete="new-password"
              onChangeText={setConfirmPassword}
              placeholder="تکرار رمز عبور"
              inputStyle={styles.inputText}
              variant="outline"
              secureTextEntry
              value={confirmPassword}
            /></> : null}
            <Button disabled={busy} onPress={() => void submit()}>{mode === "login" ? "ورود به حساب" : "ساخت حساب"}</Button>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setError("");
                router.replace(mode === "login" ? "/register" : "/login");
              }}
            >
              <Text style={styles.switchText}>{mode === "login" ? "هنوز حساب نداری؟  " : "از قبل حساب داری؟  "}<Text style={styles.link}>{mode === "login" ? "ثبت‌نام کن" : "وارد شو"}</Text></Text>
            </Pressable>
          </View>
        )}
        {error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: theme.colors.background },
    content: { flexGrow: 1, padding: 24, paddingBottom: 40, gap: 24 },
    topBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    back: { width: 42, height: 42, borderRadius: 14, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface, alignItems: "center", justifyContent: "center" },
    brand: { color: theme.colors.text, fontSize: 16, fontFamily: "Vazirmatn_700Bold", letterSpacing: 2 },
    brandDot: { color: theme.colors.primary },
    heading: { gap: 12, alignItems: "flex-end", paddingVertical: 10 },
    badge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: theme.colors.primaryMuted },
    badgeText: { color: theme.colors.primaryText, fontSize: 11, fontFamily: "Vazirmatn_600SemiBold" },
    title: { color: theme.colors.text, fontSize: 30, lineHeight: 44, fontFamily: "Vazirmatn_700Bold", textAlign: "right" },
    description: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_400Regular", textAlign: "right", lineHeight: 26 },
    panel: { padding: 22, backgroundColor: theme.colors.surface, borderRadius: 26, borderWidth: 1, borderColor: theme.colors.border, gap: 15 },
    step: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
    stepText: { color: theme.colors.primaryText, fontFamily: "Vazirmatn_600SemiBold", fontSize: 12 },
    fieldLabel: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_600SemiBold", textAlign: "right", fontSize: 12 },
    text: { color: theme.colors.text, fontFamily: "Vazirmatn_600SemiBold", textAlign: "right" },
    inputText: { textAlign: "right", fontFamily: "Vazirmatn_400Regular" },
    choice: { paddingHorizontal: 16, paddingVertical: 12, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.background, borderRadius: 14 },
    choiceSelected: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primaryMuted },
    choiceText: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_500Medium", textAlign: "right" },
    choiceTextSelected: { color: theme.colors.primaryText },
    switchText: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_500Medium", textAlign: "center" },
    link: { color: theme.colors.primaryText, fontFamily: "Vazirmatn_500Medium", textAlign: "right" },
    error: { color: theme.colors.danger, textAlign: "right", fontFamily: "Vazirmatn_400Regular" },
  });
