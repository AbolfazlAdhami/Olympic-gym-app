import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { InputOTP } from "../components/ui/input-otp";
import { LockKeyhole, Smartphone } from "lucide-react-native";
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
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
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
    if (submitting || !phone.trim() || !password) return;
    if (mode === "signup" && Array.from(password).length < 12) {
      setError("رمز عبور باید دست‌کم ۱۲ نویسه داشته باشد.");
      return;
    }
    if (mode === "signup" && password !== confirmPassword) {
      setError("رمز عبور و تکرار آن یکسان نیستند.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const account = await dispatch(logIn({ mode, phone, password })).unwrap();
      setPassword("");
      setShowPassword(false);
      setConfirmPassword("");
      if (mode === "signup" && !account.phoneVerifiedAt) await sendCode();
      if (account.phoneVerifiedAt) router.replace("/(tabs)");
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : "ورود انجام نشد.");
    } finally {
      setSubmitting(false);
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

  const feedback = error ? (
    <View style={styles.errorBox}>
      <Ionicons name="alert-circle-outline" size={20} color={theme.colors.danger} />
      <Text accessibilityRole="alert" style={styles.error}>
        {error}
      </Text>
    </View>
  ) : null;

  return (
    <SafeAreaView style={styles.page} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.topBar}>
          <Pressable accessibilityRole="button" accessibilityLabel="بازگشت" onPress={() => (router.canGoBack() ? router.back() : router.replace(user?.phoneVerifiedAt ? "/(tabs)" : "/login"))} style={styles.back}>
            <Ionicons name="arrow-forward" size={20} color={theme.colors.text} />
          </Pressable>
          <Text style={styles.brand}>
            OLYMPIC<Text style={styles.brandDot}>.</Text>
          </Text>
        </View>
        <View style={styles.heading}>
          <View pointerEvents="none" style={styles.heroRail} />
          <View pointerEvents="none" style={[styles.heroRail, styles.heroRailInner]} />
          <View style={styles.heroIcon}>
            <Ionicons name={user ? (user.phoneVerifiedAt ? "fitness-outline" : "shield-checkmark-outline") : "barbell-outline"} size={30} color={theme.colors.onPrimary} />
          </View>
          <Text style={styles.title}>{user ? (user.phoneVerifiedAt ? "پروفایل تمرینت" : "تأیید شمارهٔ همراه") : mode === "login" ? "خوش برگشتی!" : "حساب المپیک بساز"}</Text>
          {!user && <Text style={styles.description}>{mode === "login" ? "وارد شو و تمرینت را ادامه بده." : "با شمارهٔ همراهت ثبت‌نام کن."}</Text>}
        </View>
        {busy || status === "loading" ? (
          <ActivityIndicator color={theme.colors.primary} />
        ) : user && !user.phoneVerifiedAt ? (
          <View style={styles.panel}>
            <Text style={styles.text}>کد ۶ رقمی شمارهٔ {user.phoneE164}</Text>
            <Text style={styles.description}>کد تأیید آزمایشی در ترمینال API نمایش داده می‌شود و ۱۰ دقیقه اعتبار دارد.</Text>
            <InputOTP accessibilityLabel="کد تأیید شش‌رقمی" onChangeText={setCode} slotStyle={styles.codeSlot} value={code} />
            {feedback}
            <Button disabled={busy || code.length !== 6} onPress={() => void confirmCode()}>
              تأیید شماره
            </Button>
            <Pressable accessibilityRole="button" onPress={() => void sendCode()}>
              <Text style={styles.link}>دریافت کد جدید</Text>
            </Pressable>
            <Button variant="outline" disabled={busy} onPress={() => void logout()}>
              خروج از حساب
            </Button>
          </View>
        ) : user ? (
          <View style={styles.panel}>
            <Text style={styles.text}>شمارهٔ تأییدشده: {user.phoneE164}</Text>
            <Text style={styles.description}>{profile ? "اطلاعات ثبت‌شده؛ می‌توانی ویرایش کنی." : "اطلاعات اولیه‌ات را کامل کن."}</Text>
            <Text style={styles.fieldLabel}>نام</Text>
            <Input accessibilityLabel="نام" onChangeText={setName} placeholder="اسم" inputStyle={styles.inputText} variant="outline" value={name} />
            <View style={styles.metrics}>
              <View style={styles.metric}>
                <Text style={styles.fieldLabel}>قد (سانتی‌متر)</Text>
                <Input accessibilityLabel="قد به سانتی‌متر" keyboardType="number-pad" onChangeText={setHeightCm} placeholder="۱۷۵" inputStyle={styles.inputText} variant="outline" value={heightCm} />
              </View>
              <View style={styles.metric}>
                <Text style={styles.fieldLabel}>سن</Text>
                <Input accessibilityLabel="سن" keyboardType="number-pad" onChangeText={setAge} placeholder="۲۵" inputStyle={styles.inputText} variant="outline" value={age} />
              </View>
            </View>
            <Text style={styles.text}>سابقهٔ تمرین</Text>
            <View style={styles.choices}>
              {(
                [
                  ["beginner", "تازه‌کار"],
                  ["intermediate", "متوسط"],
                  ["advanced", "پیشرفته"],
                ] as const
              ).map(([value, label]) => (
                <Pressable
                  key={value}
                  style={[styles.choice, experience === value && styles.choiceSelected]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: experience === value }}
                  onPress={() => setExperience(value)}
                >
                  <Text style={[styles.choiceText, experience === value && styles.choiceTextSelected]}>
                    {experience === value ? "✓ " : ""}
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.text}>هدف تمرین</Text>
            <View style={styles.choices}>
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
            </View>
            {feedback}
            <Button disabled={busy} onPress={() => void saveProfile()}>
              ذخیرهٔ اطلاعات
            </Button>
            <Pressable accessibilityRole="button" onPress={() => void logout()}>
              <Text style={styles.link}>خروج از حساب</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.panel}>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>شمارهٔ همراه</Text>
              <Input
                icon={Smartphone}
                accessibilityLabel="شمارهٔ موبایل"
                disabled={submitting}
                autoComplete="tel"
                keyboardType="phone-pad"
                onChangeText={setPhone}
                placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                inputStyle={styles.inputText}
                variant="outline"
                value={phone}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>رمز عبور</Text>
              <Input
                icon={LockKeyhole}
                accessibilityLabel="رمز عبور"
                disabled={submitting}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                onChangeText={setPassword}
                placeholder="رمز عبورت را وارد کن"
                inputStyle={styles.inputText}
                variant="outline"
                secureTextEntry={!showPassword}
                rightComponent={
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={showPassword ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"}
                    onPress={() => setShowPassword(!showPassword)}
                    hitSlop={6}
                    style={styles.passwordToggle}
                  >
                    <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={21} color={theme.colors.textMuted} />
                  </Pressable>
                }
                value={password}
              />
              {mode === "signup" && <Text style={styles.hint}>حداقل ۱۲ نویسه</Text>}
            </View>
            {mode === "signup" && (
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>تکرار رمز عبور</Text>
                <Input
                  icon={LockKeyhole}
                  accessibilityLabel="تکرار رمز عبور"
                  disabled={submitting}
                  autoComplete="new-password"
                  onChangeText={setConfirmPassword}
                  placeholder="تکرار رمز عبور"
                  inputStyle={styles.inputText}
                  variant="outline"
                  secureTextEntry={!showPassword}
                  value={confirmPassword}
                />
              </View>
            )}
            {feedback}
            <Button size="lg" loading={submitting} disabled={!phone.trim() || !password || (mode === "signup" && !confirmPassword)} onPress={() => void submit()}>
              {mode === "login" ? "ورود به حساب" : "ساخت حساب"}
            </Button>
            <Pressable
              accessibilityRole="button"
              disabled={submitting}
              onPress={() => {
                setError("");
                router.replace(mode === "login" ? "/register" : "/login");
              }}
            >
              <Text style={styles.switchText}>
                {mode === "login" ? "هنوز حساب نداری؟  " : "از قبل حساب داری؟  "}
                <Text style={styles.link}>{mode === "login" ? "ثبت‌نام کن" : "وارد شو"}</Text>
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: theme.colors.background },
    content: { flexGrow: 1, width: "100%", maxWidth: 520, alignSelf: "center", padding: 20, paddingBottom: 40, gap: 18 },
    topBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    back: { width: 42, height: 42, borderRadius: 14, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface, alignItems: "center", justifyContent: "center" },
    brand: { color: theme.colors.text, fontSize: 16, fontFamily: "Vazirmatn_700Bold", letterSpacing: 2 },
    brandDot: { color: theme.colors.primary },
    heading: { gap: 7, alignItems: "flex-end", padding: 22, borderRadius: 26, overflow: "hidden", backgroundColor: theme.colors.surfaceRaised },
    heroRail: { position: "absolute", left: -28, top: -110, height: 300, width: 122, borderRadius: 36, backgroundColor: theme.colors.primaryMuted, transform: [{ rotate: "28deg" }] },
    heroRailInner: { left: -47, backgroundColor: theme.colors.surface, width: 102 },
    heroIcon: { width: 52, height: 52, borderRadius: 17, justifyContent: "center", alignItems: "center", backgroundColor: theme.colors.primary, marginBottom: 4 },
    title: { color: theme.colors.text, fontSize: 30, lineHeight: 44, fontFamily: "Vazirmatn_700Bold", textAlign: "right" },
    description: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_400Regular", textAlign: "right", lineHeight: 26 },
    panel: { padding: 18, backgroundColor: theme.colors.surface, borderRadius: 26, borderWidth: 1, borderColor: theme.colors.border, gap: 15 },
    field: { gap: 6 },
    fieldLabel: { color: theme.colors.text, fontFamily: "Vazirmatn_600SemiBold", textAlign: "right", fontSize: 13 },
    hint: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_400Regular", textAlign: "right", fontSize: 12 },
    passwordToggle: { minWidth: 32, minHeight: 36, alignItems: "center", justifyContent: "center" },
    codeSlot: { borderRadius: 12, backgroundColor: theme.colors.background },
    metrics: { flexDirection: "row", gap: 12 },
    metric: { flex: 1, gap: 6 },
    text: { color: theme.colors.text, fontFamily: "Vazirmatn_600SemiBold", textAlign: "right" },
    inputText: { textAlign: "right", fontFamily: "Vazirmatn_400Regular" },
    choices: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 },
    choice: { minHeight: 44, justifyContent: "center", paddingHorizontal: 13, paddingVertical: 8, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.background, borderRadius: 14 },
    choiceSelected: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primaryMuted },
    choiceText: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_500Medium", textAlign: "right" },
    choiceTextSelected: { color: theme.colors.primaryText },
    switchText: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_500Medium", textAlign: "center" },
    link: { color: theme.colors.primaryText, fontFamily: "Vazirmatn_500Medium", textAlign: "right" },
    errorBox: { flexDirection: "row-reverse", alignItems: "center", gap: 9, borderRadius: 14, borderWidth: 1, borderColor: theme.colors.danger, backgroundColor: theme.colors.surface, padding: 12 },
    error: { flex: 1, color: theme.colors.danger, textAlign: "right", fontFamily: "Vazirmatn_400Regular" },
  });
