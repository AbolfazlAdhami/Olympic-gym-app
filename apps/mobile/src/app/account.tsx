import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  authenticate,
  confirmPhoneVerification,
  currentAccount,
  loadAccountProfile,
  requestPhoneVerification,
  saveAccountProfile,
  signOut,
  type AccountProfile,
  type AccountUser,
  type ProfileInput,
} from "../auth/account";
import { theme } from "../theme/tokens";

export default function AccountScreen() {
  const router = useRouter();
  const [user, setUser] = useState<AccountUser | null>(null);
  const [mode, setMode] = useState<"signup" | "login">("login");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [experience, setExperience] = useState<ProfileInput["experience"]>("beginner");
  const [goal, setGoal] = useState<ProfileInput["goal"]>("muscle_gain");

  useEffect(() => {
    let active = true;
    void currentAccount()
      .then((account) => {
        if (active) setUser(account);
      })
      .catch(() => {
        if (active) setError("اتصال به حساب برقرار نشد. دوباره تلاش کنید.");
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, []);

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
    setBusy(true);
    setError("");
    try {
      const account = await authenticate(mode, phone, password);
      setUser(account);
      setPassword("");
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
      setUser(await confirmPhoneVerification(code));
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
      await signOut();
      setUser(null);
    } catch {
      setError("خروج در سرور تأیید نشد. دوباره وارد شوید.");
      setUser(null);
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
        <Text style={styles.description}>پروفایل و علاقه‌مندی‌های فعلی روی همین دستگاه باقی می‌مانند.</Text>
        {busy ? (
          <ActivityIndicator color={theme.colors.primary} />
        ) : user && !user.phoneVerifiedAt ? (
          <View style={styles.panel}>
            <Text style={styles.text}>شماره: {user.phoneE164}</Text>
            <Text style={styles.description}>کد تأیید آزمایشی در ترمینال API نمایش داده می‌شود و ۱۰ دقیقه اعتبار دارد.</Text>
            <TextInput
              accessibilityLabel="کد تأیید شش‌رقمی"
              keyboardType="number-pad"
              maxLength={6}
              onChangeText={setCode}
              placeholder="کد تأیید"
              placeholderTextColor={theme.colors.textSubtle}
              style={styles.input}
              value={code}
            />
            <Pressable accessibilityRole="button" onPress={() => void confirmCode()} style={styles.button}>
              <Text style={styles.buttonText}>تأیید شماره</Text>
            </Pressable>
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
            <TextInput accessibilityLabel="نام" onChangeText={setName} placeholder="اسم" placeholderTextColor={theme.colors.textSubtle} style={styles.input} value={name} />
            <TextInput accessibilityLabel="سن" keyboardType="number-pad" onChangeText={setAge} placeholder="سن" placeholderTextColor={theme.colors.textSubtle} style={styles.input} value={age} />
            <TextInput
              accessibilityLabel="قد به سانتی‌متر"
              keyboardType="number-pad"
              onChangeText={setHeightCm}
              placeholder="قد (سانتی‌متر)"
              placeholderTextColor={theme.colors.textSubtle}
              style={styles.input}
              value={heightCm}
            />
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
            <Pressable accessibilityRole="button" onPress={() => void saveProfile()} style={styles.button}>
              <Text style={styles.buttonText}>ذخیرهٔ اطلاعات</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => void logout()}>
              <Text style={styles.link}>خروج از حساب</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.panel}>
            <Text style={styles.text}>{mode === "login" ? "ورود" : "ساخت حساب"}</Text>
            <TextInput
              accessibilityLabel="شمارهٔ موبایل"
              autoComplete="tel"
              keyboardType="phone-pad"
              onChangeText={setPhone}
              placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              placeholderTextColor={theme.colors.textSubtle}
              style={styles.input}
              value={phone}
            />
            <TextInput
              accessibilityLabel="رمز عبور"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              onChangeText={setPassword}
              placeholder="رمز عبور (حداقل ۱۲ نویسه)"
              placeholderTextColor={theme.colors.textSubtle}
              secureTextEntry
              style={styles.input}
              value={password}
            />
            <Pressable accessibilityRole="button" onPress={() => void submit()} style={styles.button}>
              <Text style={styles.buttonText}>{mode === "login" ? "ورود" : "ساخت حساب"}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setError("");
                setMode(mode === "login" ? "signup" : "login");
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

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: 24, gap: 20 },
  title: { color: theme.colors.text, fontSize: 26, fontFamily: "Vazirmatn_700Bold", textAlign: "right" },
  description: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_400Regular", textAlign: "right" },
  panel: { padding: 20, backgroundColor: theme.colors.surface, borderRadius: 16, gap: 16 },
  text: { color: theme.colors.text, fontFamily: "Vazirmatn_600SemiBold", textAlign: "right" },
  input: { borderWidth: 1, borderColor: theme.colors.border, color: theme.colors.text, borderRadius: 10, padding: 14, textAlign: "right", fontFamily: "Vazirmatn_400Regular" },
  button: { backgroundColor: theme.colors.primary, padding: 14, borderRadius: 10, alignItems: "center" },
  buttonText: { color: theme.colors.background, fontFamily: "Vazirmatn_700Bold" },
  link: { color: theme.colors.primary, fontFamily: "Vazirmatn_500Medium", textAlign: "right" },
  error: { color: theme.colors.danger, textAlign: "right", fontFamily: "Vazirmatn_400Regular" },
});
