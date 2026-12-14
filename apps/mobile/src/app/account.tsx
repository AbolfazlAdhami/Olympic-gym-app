import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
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
    } catch {
      setError("خروج انجام نشد. دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.page} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable accessibilityRole="button" onPress={() => router.back()}>
          <Text style={styles.link}>بازگشت</Text>
        </Pressable>
        <Text style={styles.title}>حساب المپیک</Text>
        <Text style={styles.description}>اطلاعات حساب و پروفایل تمرین از API بارگذاری می‌شوند.</Text>
        {busy || status === "loading" ? (
          <ActivityIndicator color={theme.colors.primary} />
        ) : user && !user.phoneVerifiedAt ? (
          <View style={styles.panel}>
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
            <Button onPress={() => void confirmCode()}>تأیید شماره</Button>
            <Pressable accessibilityRole="button" onPress={() => void sendCode()}>
              <Text style={styles.link}>دریافت کد جدید</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => void logout()} style={styles.button}>
              <Text style={styles.buttonText}>خروج از حساب</Text>
            </Pressable>
          </View>
        ) : user ? (
          <View style={styles.panel}>
            <Text style={styles.text}>شمارهٔ تأییدشده: {user.phoneE164}</Text>
            <Text style={styles.description}>{profile ? "اطلاعات ثبت‌شده؛ می‌توانی ویرایش کنی." : "اطلاعات اولیه‌ات را کامل کن."}</Text>
            <Input accessibilityLabel="نام" onChangeText={setName} placeholder="اسم" inputStyle={styles.inputText} variant="outline" value={name} />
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
              <Pressable key={value} accessibilityRole="radio" accessibilityState={{ selected: experience === value }} onPress={() => setExperience(value)}>
                <Text style={styles.link}>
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
              <Pressable key={value} accessibilityRole="radio" accessibilityState={{ selected: goal === value }} onPress={() => setGoal(value)}>
                <Text style={styles.link}>
                  {goal === value ? "✓ " : ""}
                  {label}
                </Text>
              </Pressable>
            ))}
            <Button onPress={() => void saveProfile()}>ذخیرهٔ اطلاعات</Button>
            <Pressable accessibilityRole="button" onPress={() => void logout()}>
              <Text style={styles.link}>خروج از حساب</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.panel}>
            <Text style={styles.text}>{mode === "login" ? "ورود" : "ساخت حساب"}</Text>
            <Input accessibilityLabel="شمارهٔ موبایل" autoComplete="tel" keyboardType="phone-pad" onChangeText={setPhone} placeholder="۰۹۱۲۳۴۵۶۷۸۹" inputStyle={styles.inputText} variant="outline" value={phone} />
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
            {mode === "signup" ? <Input
              accessibilityLabel="تکرار رمز عبور"
              autoComplete="new-password"
              onChangeText={setConfirmPassword}
              placeholder="تکرار رمز عبور"
              inputStyle={styles.inputText}
              variant="outline"
              secureTextEntry
              value={confirmPassword}
            /> : null}
            <Button onPress={() => void submit()}>{mode === "login" ? "ورود" : "ساخت حساب"}</Button>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setError("");
                router.replace(mode === "login" ? "/register" : "/login");
              }}
            >
              <Text style={styles.link}>{mode === "login" ? "حساب ندارم" : "حساب دارم"}</Text>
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
    content: { padding: 24, gap: 20 },
    title: { color: theme.colors.text, fontSize: 26, fontFamily: "Vazirmatn_700Bold", textAlign: "right" },
    description: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_400Regular", textAlign: "right" },
    panel: { padding: 20, backgroundColor: theme.colors.surface, borderRadius: 16, gap: 16 },
    text: { color: theme.colors.text, fontFamily: "Vazirmatn_600SemiBold", textAlign: "right" },
    input: { borderWidth: 1, borderColor: theme.colors.border, color: theme.colors.text, borderRadius: 10, padding: 14, textAlign: "right", fontFamily: "Vazirmatn_400Regular" },
    inputText: { textAlign: "right", fontFamily: "Vazirmatn_400Regular" },
    button: { backgroundColor: theme.colors.primary, padding: 14, borderRadius: 10, alignItems: "center" },
    buttonText: { color: theme.colors.onPrimary, fontFamily: "Vazirmatn_700Bold" },
    link: { color: theme.colors.primaryText, fontFamily: "Vazirmatn_500Medium", textAlign: "right" },
    error: { color: theme.colors.danger, textAlign: "right", fontFamily: "Vazirmatn_400Regular" },
  });
