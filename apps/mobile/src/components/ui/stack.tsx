import { useAppTheme, type AppTheme } from "@/styles/useThemedStyles";
import { forwardRef } from "react";
import { View, type ViewProps } from "react-native";

export interface StackProps extends ViewProps {
  gap?: keyof AppTheme["spacing"];
  axis?: "vertical" | "horizontal";
}

export const Stack = forwardRef<View, StackProps>(function Stack({ gap = "sm", axis = "vertical", style, ...props }, ref) {
  const { spacing } = useAppTheme();
  return <View {...props} ref={ref} style={[{ gap: spacing[gap], flexDirection: axis === "vertical" ? "column" : "row-reverse", direction: "ltr" }, style]} />;
});
