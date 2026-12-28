import { useAppTheme } from "@/styles/useThemedStyles";
import { useColorScheme } from "@/hooks/useColorScheme";
import { forwardRef, memo } from "react";
import { Text as NativeText, type TextProps as NativeTextProps } from "react-native";

export type TextVariant = "body" | "title" | "subtitle" | "caption" | "heading" | "link";
export type TextTone = "default" | "muted" | "accent" | "danger";

export interface TextProps extends NativeTextProps {
  variant?: TextVariant;
  tone?: TextTone;
  align?: "left" | "right" | "center";
  lightColor?: string;
  darkColor?: string;
}

const sizes = { body: "body", title: "title", subtitle: "subtitle", caption: "caption", heading: "display", link: "small" } as const;

export const Text = memo(forwardRef<NativeText, TextProps>(function Text({
  variant = "body", tone, align, lightColor, darkColor, accessibilityRole, style, ...props
}, ref) {
  const { colors, typography } = useAppTheme();
  const scheme = useColorScheme();
  const heading = variant === "heading" || variant === "title" || variant === "subtitle";
  const tones = { default: colors.text, muted: colors.textMuted, accent: colors.primaryText, danger: colors.danger };
  const displayColor = scheme === "dark" ? darkColor : lightColor;
  return (
    <NativeText
      {...props} ref={ref} accessibilityRole={accessibilityRole ?? (heading ? "header" : undefined)}
      style={[
        typography[sizes[variant]],
        {
          color: displayColor ?? tones[tone ?? (variant === "caption" ? "muted" : variant === "link" ? "accent" : "default")],
          fontFamily: heading ? "Vazirmatn_700Bold" : variant === "link" ? "Vazirmatn_600SemiBold" : "Vazirmatn_400Regular",
          textAlign: align,
          writingDirection: align === "right" ? "rtl" : undefined,
          textDecorationLine: variant === "link" ? "underline" : undefined,
        },
        style,
      ]}
    />
  );
}));
