import Ionicons from "@expo/vector-icons/Ionicons";
import { Link } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { featurePages, isFeaturePageId } from "../../../features/discover/feature-pages";
import { useThemedStyles, type AppTheme } from "../../../styles/useThemedStyles";

export default function FeaturesScreen() {
  const [theme, styles] = useThemedStyles(createStyles);

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heading}>
          <Text accessibilityRole="header" style={styles.title}>امکانات المپیک</Text>
          <Text style={styles.description}>پیش‌نمایش بخش‌های در حال توسعه</Text>
        </View>

        {Object.keys(featurePages).filter(isFeaturePageId).map((id) => {
          const feature = featurePages[id];
          return (
            <Link key={id} href={{ pathname: "/(tabs)/features/[feature]", params: { feature: id } }} asChild>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={feature.title}
                accessibilityHint={feature.description}
                style={({ pressed }) => [styles.card, pressed && styles.pressed]}
              >
                <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={styles.icon}>
                  <Ionicons name={feature.icon} color={theme.colors.primaryText} size={24} />
                </View>
                <View style={styles.cardCopy}>
                  <Text style={styles.cardTitle}>{feature.title}</Text>
                  <Text style={styles.description}>{feature.description}</Text>
                </View>
                <Ionicons accessible={false} name="arrow-back" color={theme.colors.textSubtle} size={19} />
              </Pressable>
            </Link>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = ({ colors, spacing, radius }: AppTheme) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 640, alignSelf: "center", padding: spacing.xl, gap: spacing.sm },
  heading: {
    gap: spacing.xxs, padding: spacing.lg, marginBottom: spacing.xs,
    borderRadius: radius.xxl, borderRightWidth: 4, borderRightColor: colors.primary, backgroundColor: colors.surfaceRaised,
  },
  title: { fontSize: 28, fontFamily: "Vazirmatn_700Bold", textAlign: "right", color: colors.text },
  description: { fontSize: 13, lineHeight: 23, fontFamily: "Vazirmatn_400Regular", textAlign: "right", color: colors.textMuted },
  card: {
    minHeight: 86, flexDirection: "row-reverse", alignItems: "center", gap: spacing.sm, padding: spacing.md,
    borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.surfaceRaised },
  icon: {
    width: 46, height: 46, borderRadius: radius.lg, backgroundColor: colors.primaryMuted,
    alignItems: "center", justifyContent: "center",
  },
  cardCopy: { flex: 1, gap: spacing.xxs },
  cardTitle: { fontSize: 16, fontFamily: "Vazirmatn_700Bold", textAlign: "right", color: colors.text },
});
