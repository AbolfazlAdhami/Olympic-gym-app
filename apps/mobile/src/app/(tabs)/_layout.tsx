import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import { StyleSheet, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RequireCatalogSession } from "../../features/account/require-catalog-session";
import { useAppTheme } from "../../styles/useThemedStyles";

export default function TabLayout() {
  return (
    <RequireCatalogSession>
      <AuthenticatedTabs />
    </RequireCatalogSession>
  );
}

function AuthenticatedTabs() {
  const theme = useAppTheme();
  const { bottom } = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();

  return (
    <Tabs
      initialRouteName="index"
      safeAreaInsets={{ bottom: 0 }}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: theme.colors.background },
        tabBarActiveTintColor: theme.colors.primaryText,
        tabBarActiveBackgroundColor: theme.colors.primaryMuted,
        tabBarInactiveTintColor: theme.colors.textSubtle,
        tabBarLabelPosition: "below-icon",
        tabBarItemStyle: {
          marginHorizontal: theme.spacing.xxs,
          borderRadius: theme.radius.lg,
          overflow: "hidden",
        },
        tabBarStyle: {
          direction: "rtl",
          alignSelf: "center",
          width: "92%",
          maxWidth: 480,
          height: 68 + Math.max(0, fontScale - 1) * 18,
          marginTop: theme.spacing.xs,
          marginBottom: bottom + theme.spacing.xs,
          paddingHorizontal: theme.spacing.xxs,
          paddingTop: theme.spacing.xxs,
          paddingBottom: theme.spacing.xxs,
          borderRadius: theme.radius.xxl,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.16,
          shadowRadius: 10,
          elevation: 5,
        },
        tabBarLabelStyle: {
          fontFamily: "Vazirmatn_500Medium",
          fontSize: 11,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "خانه",
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? "home" : "home-outline"} color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="exercises"
        options={{
          title: "تمرین‌ها",
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? "barbell" : "barbell-outline"} color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="features"
        options={{
          title: "امکانات",
          popToTopOnBlur: true,
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? "grid" : "grid-outline"} color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "پروفایل",
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? "person-circle" : "person-circle-outline"} color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
