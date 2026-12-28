const maxWidth = 720;
const columnGap = 12;

export function introLayout(availableWidth: number, fontScale: number) {
  const width = Math.min(maxWidth, Math.max(0, availableWidth));
  const padding = width < 360 ? 16 : width < 600 ? 20 : 24;
  const contentWidth = Math.max(0, width - padding * 2);
  const comfortableText = fontScale <= 1.25;
  const split = comfortableText && contentWidth >= 540;
  const columns = comfortableText && contentWidth >= 300 ? 2 : 1;
  const toolColumns = split ? 3 : columns;
  const cellWidth = (count: number) => (contentWidth - columnGap * (count - 1)) / count;

  return {
    width, padding, contentWidth, columnGap, split, toolColumns,
    shortcutWidth: cellWidth(columns),
    toolWidth: cellWidth(toolColumns),
  };
}
