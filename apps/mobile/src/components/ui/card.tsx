import { useAppTheme, type AppTheme } from "@/styles/useThemedStyles";
import { forwardRef } from "react";
import { View, type ViewProps } from "react-native";

export interface CardProps extends ViewProps {
  variant?: "surface" | "outline" | "raised" | "accent";
  padding?: keyof AppTheme["spacing"];
}

export const Card = forwardRef<View, CardProps>(function Card({
  variant = "surface", padding = "md", style, ...props
}, ref) {
  const { colors, radius, spacing } = useAppTheme();
  return (
    <View {...props} ref={ref} style={[
      {
        borderRadius: radius.xl, padding: spacing[padding], borderColor: colors.border,
        borderWidth: variant === "outline" ? 1 : 0,
        backgroundColor: variant === "accent" ? colors.primaryMuted : variant === "raised" ? colors.surfaceRaised : colors.surface,
      },
      style,
    ]} />
  );
});
