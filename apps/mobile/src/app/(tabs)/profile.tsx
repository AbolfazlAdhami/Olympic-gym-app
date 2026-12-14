import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppSelector } from "../../store";
import { useThemedStyles, type AppTheme } from "../../styles/useThemedStyles";

export default function ProfileScreen() {
  const [theme, styles] = useThemedStyles(createStyles);
  const router = useRouter();
  const user = useAppSelector((state) => state.account.user);

  return (
    <SafeAreaView edges={["top"]} style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>فضای شخصی</Text>
        <Text style={styles.title}>پروفایل من</Text>
        <View style={styles.panel}>
          <Ionicons color={theme.colors.primary} name="person-circle-outline" size={42} />
          <Text style={styles.heading}>{user ? user.phoneE164 : "حساب المپیک"}</Text>
          <Text style={styles.description}>
            {user ? (user.phoneVerifiedAt ? "برای دیدن و ویرایش اطلاعاتت وارد حساب شو." : "شمارهٔ همراهت را در صفحهٔ حساب تأیید کن.") : "با شمارهٔ همراه و رمز عبور حساب بساز یا وارد شو."}
          </Text>
          <Pressable accessibilityRole="button" onPress={() => router.push("/account")} style={styles.button}>
            <Text style={styles.buttonText}>{user ? "مدیریت حساب" : "ورود یا ساخت حساب"}</Text>
          </Pressable>
        </View>
        <Text style={styles.note}>علاقه‌مندی‌ها و پروفایل محلی در این نسخه ذخیره نمی‌شوند.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: theme.colors.background },
    content: { flexGrow: 1, padding: theme.spacing.xl, gap: theme.spacing.md },
    eyebrow: { color: theme.colors.primaryText, fontFamily: "Vazirmatn_600SemiBold", textAlign: "right" },
    title: { color: theme.colors.text, fontSize: theme.typography.title.fontSize, fontFamily: "Vazirmatn_700Bold", textAlign: "right" },
    panel: { marginTop: theme.spacing.md, padding: theme.spacing.xl, gap: theme.spacing.md, borderRadius: theme.radius.xxl, backgroundColor: theme.colors.surface },
    heading: { color: theme.colors.text, fontSize: theme.typography.subtitle.fontSize, fontFamily: "Vazirmatn_700Bold", textAlign: "right" },
    description: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_400Regular", textAlign: "right" },
    button: { minHeight: 50, alignItems: "center", justifyContent: "center", borderRadius: theme.radius.md, backgroundColor: theme.colors.primary },
    buttonText: { color: theme.colors.onPrimary, fontFamily: "Vazirmatn_700Bold" },
    note: { color: theme.colors.textSubtle, fontFamily: "Vazirmatn_400Regular", textAlign: "right" },
  });
