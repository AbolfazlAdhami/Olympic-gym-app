import { BackArrow } from "../../components/ui/navigation-icons";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Link, useRouter, type Href } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { featurePages, type FeaturePageId } from "./feature-pages";
import { useThemedStyles, type AppTheme } from "../../styles/useThemedStyles";

export function FeaturePreview({ feature, fallback, signedIn }: { feature: FeaturePageId; fallback: Href; signedIn: boolean }) {
  const router = useRouter();
  const [theme, styles] = useThemedStyles(createStyles);
  const page = featurePages[feature];

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="بازگشت"
          onPress={() => router.canGoBack() ? router.back() : router.replace(fallback)}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        >
          <BackArrow accessible={false} color={theme.colors.text} size={20} />
        </Pressable>

        <View style={styles.header}>
          <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={styles.icon}>
            <Ionicons name={page.icon} color={theme.colors.primaryText} size={29} />
          </View>
          {feature !== "programs" && feature !== "progress" ? <Text style={styles.preview}>در حال توسعه</Text> : null}
          <Text accessibilityRole="header" style={styles.title}>{page.title}</Text>
          <Text style={styles.text}>{page.description}</Text>
        </View>

        <View style={styles.highlights}>
          {page.highlights.map((highlight) => (
            <View key={highlight} style={styles.highlight}>
              <View style={styles.bullet} />
              <Text style={[styles.text, styles.highlightText]}>{highlight}</Text>
            </View>
          ))}
        </View>

        {feature === "programs" && (
          <Link href={signedIn ? "/program" : "/register"} asChild>
            <Pressable accessibilityRole="link" style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
              <Text style={styles.actionText}>{signedIn ? "برنامهٔ تمرینی من" : "ثبت‌نام"}</Text>
            </Pressable>
          </Link>
        )}
        {feature === "progress" && (
          <Link href={signedIn ? "/weight-progress" : "/register"} asChild>
            <Pressable accessibilityRole="link" style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
              <Text style={styles.actionText}>{signedIn ? "روند وزن من" : "ثبت‌نام"}</Text>
            </Pressable>
          </Link>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = ({ colors, spacing, radius }: AppTheme) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { direction: "ltr", width: "100%", maxWidth: 640, alignSelf: "center", padding: spacing.xl, gap: spacing.lg },
  back: {
    width: 48, height: 48, alignSelf: "flex-end", borderRadius: radius.md, backgroundColor: colors.surface,
    alignItems: "center", justifyContent: "center", borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border,
  },
  pressed: { opacity: 0.7 },
  header: { gap: spacing.sm, alignItems: "flex-end" },
  icon: {
    width: 60, height: 60, borderRadius: radius.xl, backgroundColor: colors.primaryMuted,
    alignItems: "center", justifyContent: "center",
  },
  preview: { color: colors.primaryText, fontFamily: "Vazirmatn_600SemiBold", textAlign: "right", fontSize: 13 },
  title: { color: colors.text, fontSize: 29, fontFamily: "Vazirmatn_700Bold", textAlign: "right" },
  text: { color: colors.textMuted, fontSize: 15, lineHeight: 27, fontFamily: "Vazirmatn_400Regular", textAlign: "right" },
  highlights: { gap: spacing.sm, padding: spacing.lg, backgroundColor: colors.surface, borderRadius: radius.xl },
  highlight: { flexDirection: "row-reverse", alignItems: "center", gap: spacing.sm },
  highlightText: { flex: 1 },
  bullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary },
  action: { minHeight: 48, justifyContent: "center", alignItems: "center", borderRadius: radius.lg, backgroundColor: colors.primary },
  actionText: { color: colors.onPrimary, fontFamily: "Vazirmatn_700Bold", textAlign: "center" },
});
