import React from "react";
import { SvgXml } from "react-native-svg";
import { getIconSvg, type IconCategory, type IconTheme, type IconValue } from "./index";

export type ExerciseIconProps<C extends IconCategory> = {
  category: C;
  value: IconValue<C>;
  theme?: IconTheme;
  size?: number;
  accessibilityLabel?: string;
};
export function ExerciseIcon<C extends IconCategory>({ category, value, theme = "light", size = 40, accessibilityLabel }: ExerciseIconProps<C>) {
  return <SvgXml xml={getIconSvg(category, value, theme)} width={size} height={size} accessible={!!accessibilityLabel} accessibilityLabel={accessibilityLabel} />;
}
