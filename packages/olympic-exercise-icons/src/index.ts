import { iconMap, labelsFa, svgByTheme } from './icons';
export { iconMap, labelsFa };
export type IconCategory = keyof typeof iconMap;
export type IconTheme = keyof typeof svgByTheme;
export type IconValue<C extends IconCategory> = keyof (typeof iconMap)[C] & string;
export type IconId = keyof typeof svgByTheme.light;
export function getIconId<C extends IconCategory>(category: C, value: IconValue<C>): IconId {
  return (iconMap[category] as Readonly<Record<string, IconId>>)[value];
}
export function getIconSvg<C extends IconCategory>(category: C, value: IconValue<C>, theme: IconTheme = 'light'): string {
  return svgByTheme[theme][getIconId(category, value)];
}
export function findIconSvg(category: IconCategory, value: string, theme: IconTheme = 'light'): string | undefined {
  const map = iconMap[category] as Readonly<Record<string, IconId>>;
  return Object.prototype.hasOwnProperty.call(map, value) ? svgByTheme[theme][map[value]] : undefined;
}
