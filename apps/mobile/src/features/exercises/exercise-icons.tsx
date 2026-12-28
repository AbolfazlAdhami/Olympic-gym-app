import { memo } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { findIconSvg, type IconCategory } from "@gym-app/exercise-icons";
import { StyleSheet, Text, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { useColorScheme } from "../../hooks/useColorScheme";
import { palettes } from "../../styles/palettes";
import { useThemedStyles, type AppTheme } from "../../styles/useThemedStyles";
import type { CatalogListItem } from "./catalog.api";
import { getExerciseLabel } from "./exercise-labels.fa";

export const CatalogIcon = memo(function CatalogIcon({ category, value, size }: { category: IconCategory; value: string; size: number }) {
  const scheme = useColorScheme();
  const svg = findIconSvg(category, value, scheme);

  return svg ? (
    <SvgXml xml={svg} width={size} height={size} accessible={false} />
  ) : (
    <Ionicons accessible={false} name={category === "equipment" ? "barbell-outline" : "body-outline"} color={palettes[scheme].primaryText} size={size} />
  );
});

export function ExerciseCardMetadata({ exercise }: { exercise: Pick<CatalogListItem, "target" | "equipment"> }) {
  const [, styles] = useThemedStyles(createStyles);
  return (
    <View style={styles.metadata}>
      {(["target", "equipment"] as const).map((category) => (
        <View key={category} style={styles.item}>
          <CatalogIcon category={category} value={exercise[category]} size={23} />
          <Text style={styles.label}>{getExerciseLabel(category, exercise[category])}</Text>
        </View>
      ))}
    </View>
  );
}

const createStyles = ({ colors, spacing }: AppTheme) =>
  StyleSheet.create({
    metadata: { direction: "ltr", flexDirection: "row-reverse", flexWrap: "wrap", columnGap: spacing.sm },
    item: { flexDirection: "row-reverse", alignItems: "center", gap: spacing.xxs, maxWidth: "100%" },
    label: { flexShrink: 1, color: colors.textMuted, fontFamily: "Vazirmatn_400Regular", fontSize: 13, textAlign: "right", writingDirection: "rtl" },
  });
