import { palettes } from "../styles/palettes";

export const theme = {
  colors: palettes.dark,
  spacing: {
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
    xxxl: 40,
    huge: 48,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    pill: 999,
  },
  typography: {
    caption: {
      fontSize: 12,
      lineHeight: 18,
    },
    small: {
      fontSize: 14,
      lineHeight: 22,
    },
    body: {
      fontSize: 16,
      lineHeight: 26,
    },
    subtitle: {
      fontSize: 18,
      lineHeight: 28,
    },
    title: {
      fontSize: 24,
      lineHeight: 34,
    },
    display: {
      fontSize: 32,
      lineHeight: 42,
    },
  },
} as const;
