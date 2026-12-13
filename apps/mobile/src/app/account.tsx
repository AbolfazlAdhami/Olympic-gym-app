import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { authenticate, currentAccount, signOut, type AccountUser } from "../auth/account";
import { theme } from "../theme/tokens";

export default function AccountScreen() {
  const router = useRouter();
  const [user, setUser] = useState<AccountUser | null>(null);
  const [mode, setMode] = useState<"signup" | "login">("login");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void currentAccount().then(account => { if (active) setUser(account); })
      .catch(() => { if (active) setError("اتصال به حساب برقرار نشد. دوباره تلاش کنید."); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, []);

  async function submit(): Promise<void> {
    setBusy(true); setError("");
    try {
      const account = await authenticate(mode, phone, password);
      setUser(account); setPassword("");
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : "ورود انجام نشد.");
    } finally { setBusy(false); }
  }

  async function logout(): Promise<void> {
    setBusy(true); setError("");
    try { await signOut(); setUser(null); }
    catch { setError("خروج در سرور تأیید نشد. دوباره وارد شوید."); setUser(null); }
    finally { setBusy(false); }
  }

  return (
    <SafeAreaView style={styles.page} edges={["top", "bottom"]}>
      <Pressable accessibilityRole="button" onPress={() => router.back()}><Text style={styles.link}>بازگشت</Text></Pressable>
      <Text style={styles.title}>حساب المپیک</Text>
      <Text style={styles.description}>پروفایل و علاقه‌مندی‌های فعلی روی همین دستگاه باقی می‌مانند.</Text>
      {busy ? <ActivityIndicator color={theme.colors.primary} /> : user ? (
        <View style={styles.panel}>
          <Text style={styles.text}>شماره: {user.phoneE164}</Text>
          <Text style={styles.description}>{user.phoneVerifiedAt ? "شمارهٔ شما تأیید شده است." : "شمارهٔ شما هنوز تأیید نشده است."}</Text>
          <Pressable accessibilityRole="button" onPress={() => void logout()} style={styles.button}><Text style={styles.buttonText}>خروج از حساب</Text></Pressable>
        </View>
      ) : (
        <View style={styles.panel}>
          <Text style={styles.text}>{mode === "login" ? "ورود" : "ساخت حساب"}</Text>
          <TextInput accessibilityLabel="شمارهٔ موبایل" autoComplete="tel" keyboardType="phone-pad" onChangeText={setPhone} placeholder="۰۹۱۲۳۴۵۶۷۸۹" placeholderTextColor={theme.colors.textSubtle} style={styles.input} value={phone} />
          <TextInput accessibilityLabel="رمز عبور" autoComplete={mode === "login" ? "current-password" : "new-password"} onChangeText={setPassword} placeholder="رمز عبور (حداقل ۱۲ نویسه)" placeholderTextColor={theme.colors.textSubtle} secureTextEntry style={styles.input} value={password} />
          <Pressable accessibilityRole="button" onPress={() => void submit()} style={styles.button}><Text style={styles.buttonText}>{mode === "login" ? "ورود" : "ساخت حساب"}</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => { setError(""); setMode(mode === "login" ? "signup" : "login"); }}><Text style={styles.link}>{mode === "login" ? "حساب ندارم" : "حساب دارم"}</Text></Pressable>
        </View>
      )}
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.colors.background, padding: 24, gap: 20 },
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
