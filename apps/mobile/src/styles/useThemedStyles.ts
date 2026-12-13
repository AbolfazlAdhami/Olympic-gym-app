import { useMemo } from "react";
import { useColorScheme } from "../hooks/useColorScheme";
import { theme as baseTheme } from "../theme/tokens";
import { palettes } from "./palettes";

const themes = {
  dark: { ...baseTheme, colors: palettes.dark },
  light: { ...baseTheme, colors: palettes.light },
};

export type AppTheme = (typeof themes)[keyof typeof themes];

export function useAppTheme(): AppTheme {
  return themes[useColorScheme()];
}

export function useThemedStyles<T>(createStyles: (theme: AppTheme) => T): [AppTheme, T] {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [createStyles, theme]);
  return [theme, styles];
}
