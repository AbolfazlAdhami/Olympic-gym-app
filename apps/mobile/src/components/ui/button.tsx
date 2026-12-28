import { Icon } from "@/components/ui/icon";
import { ButtonSpinner, type SpinnerVariant } from "@/components/ui/spinner";
import { useHaptics } from "@/hooks/useHaptics";
import { useAppTheme } from "@/styles/useThemedStyles";
import type { LucideProps } from "lucide-react-native";
import { forwardRef, type ComponentType, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextStyle } from "react-native";

export type ButtonVariant = "default" | "destructive" | "success" | "outline" | "secondary" | "ghost" | "link";
export type ButtonSize = "default" | "sm" | "lg" | "icon";

export interface ButtonProps extends Omit<PressableProps, "children"> {
  label?: string;
  children?: ReactNode;
  animation?: boolean;
  activeOpacity?: number;
  haptic?: boolean;
  icon?: ComponentType<LucideProps>;
  trailingIcon?: ComponentType<LucideProps>;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingVariant?: SpinnerVariant;
  fullWidth?: boolean;
  textStyle?: StyleProp<TextStyle>;
}

const heights = { sm: 44, default: 48, lg: 54, icon: 48 };
const iconSizes = { sm: 16, default: 19, lg: 22, icon: 22 };

export const Button = forwardRef<View, ButtonProps>(function Button({
  children, label, icon, trailingIcon, variant = "default", size = "default", disabled = false, loading = false,
  animation = true, activeOpacity = 0.8, haptic = true, loadingVariant = "default", fullWidth = false, textStyle, style,
  onPress, accessibilityLabel, accessibilityRole = "button", accessibilityState, ...props
}, ref) {
  const { colors, radius, spacing, typography } = useAppTheme();
  const feedback = useHaptics(haptic);
  const inactive = disabled || loading;
  const variants = {
    default: { backgroundColor: colors.primary, color: colors.onPrimary },
    destructive: { backgroundColor: colors.surfaceRaised, color: colors.danger },
    success: { backgroundColor: colors.surfaceRaised, color: colors.secondary },
    outline: { backgroundColor: "transparent", color: colors.text },
    secondary: { backgroundColor: colors.primaryMuted, color: colors.primaryText },
    ghost: { backgroundColor: "transparent", color: colors.primaryText },
    link: { backgroundColor: "transparent", color: colors.primaryText },
  };
  const { backgroundColor, color } = variants[variant];
  const content = children ?? label;
  const resolvedLabel = accessibilityLabel ?? label ?? (typeof content === "string" ? content : undefined);

  return (
    <Pressable
      {...props}
      ref={ref}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={resolvedLabel}
      accessibilityState={{ ...accessibilityState, disabled: inactive, busy: loading || accessibilityState?.busy }}
      disabled={inactive}
      onPress={onPress ? (event) => {
        feedback("impact-light");
        onPress(event);
      } : undefined}
      style={(state) => [
        styles.base,
        {
          minHeight: heights[size], borderRadius: radius.md, backgroundColor, gap: spacing.xs,
          borderWidth: variant === "outline" ? 1 : 0, borderColor: colors.border,
          paddingHorizontal: size === "icon" || variant === "link" ? 0 : spacing.md,
          paddingVertical: spacing.xs,
        },
        size === "icon" && { width: heights.icon },
        fullWidth && styles.fullWidth,
        typeof style === "function" ? style(state) : style,
        disabled ? styles.disabled : state.pressed && animation && { opacity: activeOpacity },
      ]}
    >
      {loading ? <ButtonSpinner size={size} variant={loadingVariant} color={color} /> : (
        <>
          {icon ? <Icon name={icon} color={color} size={iconSizes[size]} /> : null}
          {typeof content === "string" || typeof content === "number" ? (
            <Text style={[
              styles.label, typography.small, { color }, variant === "link" && styles.link, textStyle,
            ]}>{content}</Text>
          ) : content}
          {trailingIcon ? <Icon name={trailingIcon} color={color} size={iconSizes[size]} /> : null}
        </>
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  base: { direction: "ltr", flexDirection: "row-reverse", justifyContent: "center", alignItems: "center" },
  label: { flexShrink: 1, fontFamily: "Vazirmatn_700Bold", textAlign: "center", writingDirection: "rtl" },
  link: { textDecorationLine: "underline" },
  fullWidth: { alignSelf: "stretch" },
  disabled: { opacity: 0.5 },
});
