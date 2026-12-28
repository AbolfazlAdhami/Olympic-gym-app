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
          <View style={styles.panelGlow} />
          <View style={styles.avatar}><Ionicons color={theme.colors.primary} name="person-outline" size={38} /></View>
          <Text style={styles.status}>حساب المپیک</Text>
          <Text style={styles.heading}>{user ? user.phoneE164 : "حساب المپیک"}</Text>
          <Text style={styles.description}>
            {user?.phoneVerifiedAt ? "اطلاعات تمرینت را در صفحهٔ حساب ببین و ویرایش کن." : "شمارهٔ همراهت را ببین و حسابت را مدیریت کن."}
          </Text>
          <Pressable accessibilityRole="button" onPress={() => router.push("/account")} style={styles.button}>
            <Text style={styles.buttonText}>مدیریت حساب  ←</Text>
          </Pressable>
        </View>
        <View style={styles.info}><Ionicons name="shield-checkmark-outline" size={20} color={theme.colors.primary} /><Text style={styles.note}>اطلاعات حساب از API بارگذاری می‌شوند.</Text></View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: theme.colors.background },
    content: { flexGrow: 1, padding: theme.spacing.xl, gap: 20 },
    eyebrow: { color: theme.colors.primaryText, fontFamily: "Vazirmatn_600SemiBold", textAlign: "right" },
    title: { color: theme.colors.text, fontSize: 31, fontFamily: "Vazirmatn_700Bold", textAlign: "right" },
    panel: { marginTop: theme.spacing.md, padding: 26, gap: 17, borderRadius: 28, backgroundColor: theme.colors.surfaceRaised, overflow: "hidden" },
    panelGlow: { position: "absolute", width: 180, height: 180, borderRadius: 90, backgroundColor: theme.colors.primaryMuted, left: -90, top: -80 },
    avatar: { width: 75, height: 75, borderRadius: 23, backgroundColor: theme.colors.surface, alignItems: "center", justifyContent: "center" },
    status: { color: theme.colors.primaryText, fontFamily: "Vazirmatn_600SemiBold", textAlign: "right", fontSize: 12 },
    heading: { color: theme.colors.text, fontSize: theme.typography.subtitle.fontSize, fontFamily: "Vazirmatn_700Bold", textAlign: "right" },
    description: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_400Regular", textAlign: "right", lineHeight: 27 },
    button: { minHeight: 54, alignItems: "center", justifyContent: "center", borderRadius: 16, backgroundColor: theme.colors.primary },
    buttonText: { color: theme.colors.onPrimary, fontFamily: "Vazirmatn_700Bold" },
    info: { flexDirection: "row", gap: 10, alignItems: "center", padding: 18, borderRadius: 18, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface },
    note: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_400Regular", textAlign: "right", fontSize: 12 },
  });
