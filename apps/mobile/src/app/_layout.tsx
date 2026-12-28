import { useEffect } from "react";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useFonts, Vazirmatn_400Regular, Vazirmatn_500Medium, Vazirmatn_600SemiBold, Vazirmatn_700Bold } from "@expo-google-fonts/vazirmatn";
import { Stack, type ErrorBoundaryProps } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { setBackgroundColorAsync } from "expo-system-ui";
import { Provider } from "react-redux";
import { ModeProvider } from "../providers/mode-provider";
import { store, useAppDispatch, useAppSelector } from "../store";
import { loadAccount } from "../features/account/account.slice";
import { canEnterApp } from "../features/account/account-access";
import { useThemedStyles, type AppTheme } from "../styles/useThemedStyles";

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const [, styles] = useThemedStyles(createStyles);
  console.error("An unexpected screen error occurred.", error);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>مشکلی پیش آمد</Text>
      <Pressable accessibilityRole="button" onPress={() => void retry()} style={styles.button}>
        <Text style={styles.buttonText}>تلاش دوباره</Text>
      </Pressable>
    </View>
  );
}

function AppLayout() {
  const dispatch = useAppDispatch();
  const account = useAppSelector((state) => state.account);
  const sessionLoaded = account.status === "ready" || account.status === "error";
  useEffect(() => {
    void dispatch(loadAccount());
  }, [dispatch]);
  const [theme, styles] = useThemedStyles(createStyles);
  const background = theme.colors.background;
  useEffect(() => {
    void setBackgroundColorAsync(background).catch(() => {
      if (__DEV__) console.warn("Could not update the native root background.");
    });
  }, [background]);

  const [fontsLoaded, fontError] = useFonts({ Vazirmatn_400Regular, Vazirmatn_500Medium, Vazirmatn_600SemiBold, Vazirmatn_700Bold });
  return (
    <View style={styles.root}>
      <StatusBar style="auto" />
      {(fontsLoaded || fontError) && sessionLoaded ? (
        <Stack screenOptions={{ headerShown: false, animation: Platform.OS === "android" ? "slide_from_left" : undefined, contentStyle: { backgroundColor: background } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="login" />
          <Stack.Screen name="register" />
          <Stack.Screen name="preview/[feature]" />
          <Stack.Protected guard={canEnterApp(account)}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="exercise/[id]" />
            <Stack.Screen name="account" />
            <Stack.Screen name="program" />
            <Stack.Screen name="weight-progress" />
          </Stack.Protected>
        </Stack>
      ) : (
        <View style={styles.container}>
          <Text style={styles.brand}>OLYMPIC</Text>
          <ActivityIndicator color={theme.colors.primary} size="large" />
        </View>
      )}
    </View>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <ModeProvider defaultMode="system">
        <AppLayout />
      </ModeProvider>
    </Provider>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.colors.background },
    container: { flex: 1, alignItems: "center", justifyContent: "center", gap: theme.spacing.lg, padding: theme.spacing.xl, backgroundColor: theme.colors.background },
    brand: { color: theme.colors.primaryText, fontFamily: "Vazirmatn_700Bold", letterSpacing: 4 },
    title: { color: theme.colors.text, fontSize: theme.typography.subtitle.fontSize, fontFamily: "Vazirmatn_700Bold" },
    button: { minHeight: 48, justifyContent: "center", paddingHorizontal: theme.spacing.xl, borderRadius: theme.radius.md, backgroundColor: theme.colors.primary },
    buttonText: { color: theme.colors.onPrimary, fontFamily: "Vazirmatn_600SemiBold" },
  });
