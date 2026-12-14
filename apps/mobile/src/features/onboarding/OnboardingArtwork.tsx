import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { useThemedStyles, type AppTheme } from "../../styles/useThemedStyles";

export type ArtworkKind = "catalog" | "guide" | "profile";

const photos = {
  catalog: require("../../../assets/onboarding/bench-press.jpg"),
  guide: require("../../../assets/onboarding/dumbbell-clean.jpg"),
};

const artworkPaths = {
  catalog: "M14 13h12v12H14z M38 13h12v12H38z M14 37h12v12H14z M38 37h12v12H38z",
  guide: "M12 32h8l6-12 10 26 6-14h10",
  profile: "M32 13a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M15 51v-4c0-6 7-10 17-10s17 4 17 10v4",
} satisfies Record<ArtworkKind, string>;

export function OnboardingArtwork({ kind, height }: { kind: ArtworkKind; height: number }) {
  const [theme, styles] = useThemedStyles(createStyles);
  const isProfile = kind === "profile";

  return (
    <View style={[styles.frame, { height }]} accessible={false} importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={kind} x1="0%" y1="100%" x2="100%" y2="0%">
            <Stop offset="0" stopColor={theme.colors.surfaceRaised} />
            <Stop offset="1" stopColor={theme.colors.primaryMuted} />
          </LinearGradient>
        </Defs>
        <Rect width="360" height="240" fill={`url(#${kind})`} />
        <Circle cx="180" cy="120" r="92" fill="none" stroke={theme.colors.primary} strokeOpacity={0.42} />
        <Circle cx="180" cy="120" r="111" fill="none" stroke={theme.colors.primary} strokeOpacity={0.26} strokeDasharray="3 7" />
        <Path d="M-20 220 110 90 M-10 245 102 133 M265 86 375-24 M295 93 379 9" fill="none" stroke={theme.colors.primary} strokeOpacity={0.48} />
        <Path d="M45 68h18m-9-9v18m250 92h18m-9-9v18" stroke={theme.colors.primaryText} strokeWidth="2" strokeLinecap="round" />
      </Svg>

      {isProfile ? (
        <View style={styles.profilePlate}>
          <View style={styles.profileIcon}>
            <Svg width="62" height="62" viewBox="0 0 64 64">
              <Path d={artworkPaths.profile} stroke={theme.colors.onPrimary} strokeWidth="3" fill="none" strokeLinecap="round" />
            </Svg>
          </View>
          <View style={styles.profileLines}>
            <View style={[styles.profileLine, styles.profileLineAccent]} />
            <View style={styles.profileLine} />
            <View style={[styles.profileLine, styles.profileLineShort]} />
          </View>
        </View>
      ) : (
        <>
          <View style={[styles.photoFrame, kind === "guide" && styles.photoFrameGuide]}>
            <Image source={photos[kind]} style={styles.photo} contentFit="contain" />
          </View>
          <View style={styles.stamp}>
            <Svg width="34" height="34" viewBox="0 0 64 64">
              <Path d={artworkPaths[kind]} stroke={theme.colors.onPrimary} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          </View>
        </>
      )}
    </View>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  frame: { borderRadius: 28, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceRaised, overflow: "hidden", justifyContent: "center", alignItems: "center" },
  photoFrame: { height: "72%", aspectRatio: 1, borderRadius: 22, padding: 6, backgroundColor: theme.colors.surface, transform: [{ rotate: "-7deg" }] },
  photoFrameGuide: { transform: [{ rotate: "7deg" }] },
  photo: { flex: 1, width: "100%", borderRadius: 17 },
  stamp: { position: "absolute", right: "17%", bottom: "13%", width: 51, height: 51, borderRadius: 16, backgroundColor: theme.colors.primary, alignItems: "center", justifyContent: "center", transform: [{ rotate: "10deg" }] },
  profilePlate: { width: "65%", maxWidth: 235, gap: 14, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface, padding: 16, borderRadius: 23, transform: [{ rotate: "-7deg" }] },
  profileIcon: { width: 64, height: 64, alignItems: "center", justifyContent: "center", borderRadius: 18, backgroundColor: theme.colors.primary },
  profileLines: { flex: 1, gap: 8 },
  profileLine: { height: 6, borderRadius: 3, backgroundColor: theme.colors.border },
  profileLineAccent: { width: "78%", backgroundColor: theme.colors.primary },
  profileLineShort: { width: "60%" },
});
