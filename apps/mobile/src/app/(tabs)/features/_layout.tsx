import { Stack } from "expo-router";
import { useAppTheme } from "../../../styles/useThemedStyles";

export const unstable_settings = { initialRouteName: "index" };

export default function FeaturesLayout() {
  const { colors } = useAppTheme();

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="[feature]" />
    </Stack>
  );
}
