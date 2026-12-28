import { useRef, useState } from "react";
import { StyleSheet, Text, View, type GestureResponderEvent } from "react-native";
import { useThemedStyles, type AppTheme } from "../../styles/useThemedStyles";
import { metricRulerPosition, rulerTickSpacing } from "./profile-form";

const format = new Intl.NumberFormat("fa-IR");
const dragThreshold = 4;
const labelWidth = 44;

interface ProfileMetricSliderProps {
  label: string;
  unit: string;
  min: number;
  max: number;
  start: number;
  value: number | null;
  disabled: boolean;
  error?: string;
  onChange: (value: number) => void;
}

export function ProfileMetricSlider({
  label, unit, min, max, start, value, disabled, error, onChange,
}: ProfileMetricSliderProps) {
  const [, styles] = useThemedStyles(createStyles);
  const [width, setWidth] = useState(0);
  const [dragPosition, setDragPosition] = useState<number | null>(null);
  const touch = useRef<{ pageX: number; rulerX: number; value: number; dragged: boolean } | null>(null);
  const position = dragPosition ?? value ?? start;
  const picked = Math.round(position);
  const display = dragPosition !== null || value !== null ? `${format.format(picked)} ${unit}` : "نوار را بکش";
  const center = width / 2;
  const visibleRadius = (center + labelWidth / 2) / rulerTickSpacing;
  const first = Math.max(min, Math.floor(position - visibleRadius));
  const last = Math.min(max, Math.ceil(position + visibleRadius));

  function startDrag({ nativeEvent }: GestureResponderEvent) {
    touch.current = { pageX: nativeEvent.pageX, rulerX: nativeEvent.locationX, value: position, dragged: false };
  }

  function moveDrag({ nativeEvent }: GestureResponderEvent) {
    const origin = touch.current;
    if (!origin || disabled) return;

    const distance = nativeEvent.pageX - origin.pageX;
    origin.dragged ||= Math.abs(distance) >= dragThreshold;
    if (origin.dragged) setDragPosition(metricRulerPosition(origin.value, distance, min, max));
  }

  function finishDrag({ nativeEvent }: GestureResponderEvent) {
    const origin = touch.current;
    if (origin && !disabled) {
      const distance = nativeEvent.pageX - origin.pageX;
      const offset = origin.dragged || Math.abs(distance) >= dragThreshold ? distance : center - origin.rulerX;
      onChange(Math.round(metricRulerPosition(origin.value, offset, min, max)));
    }
    cancelDrag();
  }

  function cancelDrag() {
    touch.current = null;
    setDragPosition(null);
  }

  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        accessibilityValue={{ min, max, now: value ?? undefined, text: value === null ? "انتخاب نشده" : display }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={({ nativeEvent }) => {
          if (disabled) return;
          if (nativeEvent.actionName === "increment") onChange(Math.min(max, picked + 1));
          if (nativeEvent.actionName === "decrement") onChange(Math.max(min, picked - 1));
        }}
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
        onStartShouldSetResponder={() => !disabled && width > 0}
        onResponderGrant={startDrag}
        onResponderMove={moveDrag}
        onResponderRelease={finishDrag}
        onResponderTerminate={cancelDrag}
        onResponderTerminationRequest={() => true}
        style={styles.ruler}
      >
        {width > 0 ? (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Text style={styles.value}>{display}</Text>
            <View style={styles.baseline} />
            {Array.from({ length: last - first + 1 }, (_, index) => {
              const tick = first + index;
              const major = tick % 5 === 0;
              const centered = tick === picked;
              const left = center + (position - tick) * rulerTickSpacing;
              return (
                <View key={tick} style={[styles.tickColumn, { left }]}>
                  <View style={[styles.tick, major && styles.majorTick, centered && styles.selectedTick]} />
                  {major || tick === min || tick === max ? (
                    <Text maxFontSizeMultiplier={1.4} style={[styles.number, centered && styles.selectedNumber]}>
                      {format.format(tick)}
                    </Text>
                  ) : null}
                </View>
              );
            })}
            <View style={[styles.marker, { left: center }]} />
          </View>
        ) : null}
      </View>
      {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const createStyles = ({ colors, radius, spacing }: AppTheme) => StyleSheet.create({
  group: { gap: spacing.xs },
  label: { color: colors.text, fontSize: 14, fontFamily: "Vazirmatn_600SemiBold", textAlign: "right", writingDirection: "rtl" },
  value: {
    position: "absolute", top: spacing.xxs, alignSelf: "center",
    color: colors.primaryText, fontSize: 15, fontFamily: "Vazirmatn_700Bold", textAlign: "center", writingDirection: "rtl",
    paddingHorizontal: spacing.sm, paddingVertical: spacing.xxs, borderRadius: radius.md, backgroundColor: colors.primaryMuted,
  },
  ruler: {
    direction: "ltr", position: "relative", height: 100, overflow: "hidden", borderRadius: radius.lg,
    backgroundColor: colors.background, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth,
  },
  baseline: { position: "absolute", top: 67, left: 0, right: 0, height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  tickColumn: {
    position: "absolute", top: 41, width: labelWidth, height: 53, alignItems: "center",
    transform: [{ translateX: -labelWidth / 2 }],
  },
  tick: { position: "absolute", bottom: 26, height: 12, width: 1, backgroundColor: colors.textSubtle },
  majorTick: { height: 22, width: 2, backgroundColor: colors.textMuted },
  selectedTick: { backgroundColor: colors.primary },
  number: {
    position: "absolute", top: 30, color: colors.textMuted, fontFamily: "Vazirmatn_500Medium",
    fontSize: 12, textAlign: "center",
  },
  selectedNumber: { color: colors.primaryText, fontFamily: "Vazirmatn_700Bold" },
  marker: {
    position: "absolute", top: 35, width: 3, height: 33, borderRadius: radius.pill,
    backgroundColor: colors.primary, transform: [{ translateX: -1.5 }],
  },
  error: { color: colors.danger, fontSize: 12, fontFamily: "Vazirmatn_400Regular", textAlign: "right", writingDirection: "rtl" },
});
