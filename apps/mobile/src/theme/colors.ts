import { palettes, type PaletteMode } from "../styles/palettes";

function createColors(mode: PaletteMode) {
  const color = palettes[mode];
  return {
    background: color.background,
    foreground: color.text,
    card: color.surface,
    cardForeground: color.text,
    popover: color.surfaceRaised,
    popoverForeground: color.text,
    primary: color.primary,
    primaryForeground: color.onPrimary,
    secondary: color.surfaceRaised,
    secondaryForeground: color.text,
    muted: color.primaryMuted,
    mutedForeground: color.textMuted,
    accent: color.primaryMuted,
    accentForeground: color.text,
    destructive: color.danger,
    destructiveForeground: mode === "dark" ? color.onPrimary : "#FFFFFF",
    border: color.border,
    input: color.border,
    ring: color.primary,
    text: color.text,
    textMuted: color.textMuted,
    tint: color.primary,
    icon: color.textMuted,
    tabIconDefault: color.textSubtle,
    tabIconSelected: color.primary,
    blue: color.primary,
    green: color.secondary,
    red: color.danger,
    orange: color.primary,
    yellow: color.warning,
    pink: "#DE719C",
    purple: "#9E80D6",
    teal: color.secondary,
    indigo: "#7584CB",
    success: color.secondary,
    successForeground: mode === "dark" ? color.onPrimary : "#FFFFFF",
    warning: color.warning,
    warningForeground: color.onPrimary,
    info: "#487DB8",
    infoForeground: "#FFFFFF",
    error: color.danger,
    errorForeground: mode === "dark" ? color.onPrimary : "#FFFFFF",
  };
}

export const lightColors = createColors("light");
export const darkColors = createColors("dark");
export const Colors = { light: lightColors, dark: darkColors };
export type ColorKeys = keyof typeof lightColors;

export function withOpacity(color: string, opacity: number): string {
  if (color.startsWith("rgba")) return color;
  if (!/^#[\da-fA-F]{6}$/.test(color)) return color;
  const red = parseInt(color.slice(1, 3), 16);
  const green = parseInt(color.slice(3, 5), 16);
  const blue = parseInt(color.slice(5, 7), 16);
  return `rgba(${red}, ${green}, ${blue}, ${opacity})`;
}
