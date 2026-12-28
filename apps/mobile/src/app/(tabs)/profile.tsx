import { ForwardArrow } from "../../components/ui/navigation-icons";
import { ScrollView, StyleSheet } from "react-native";
import { ChartNoAxesCombined, ClipboardList, UserRound } from "lucide-react-native";
import { Link } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, Stack, Text } from "../../components/ui";
import { useAppSelector } from "../../store";
import { useThemedStyles, type AppTheme } from "../../styles/useThemedStyles";

export default function ProfileScreen() {
  const [theme, styles] = useThemedStyles(createStyles);
  const user = useAppSelector((state) => state.account.user);

  return (
    <SafeAreaView edges={["top"]} style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <Stack gap="xl">
          <Text variant="heading" align="right">پروفایل من</Text>
          <Card variant="accent" padding="lg">
            <Stack gap="md">
              <Stack axis="horizontal" style={styles.identity}>
                <Card padding="sm">
                  <UserRound accessible={false} color={theme.colors.primaryText} size={29} />
                </Card>
                <Stack gap="xxs" style={styles.identityCopy}>
                  <Text variant="subtitle" align="right">حساب المپیک</Text>
                  {user ? <Text tone="muted" align="right" style={styles.phone}>{user.phoneE164}</Text> : null}
                </Stack>
              </Stack>
              {user ? (
                <Text variant="caption" align="right">{user.phoneVerifiedAt ? "شمارهٔ همراه تأیید شده است" : "شمارهٔ همراه هنوز تأیید نشده است"}</Text>
              ) : null}
              <Link href="/account" asChild>
                <Button accessibilityRole="link" fullWidth trailingIcon={ForwardArrow}>مدیریت حساب</Button>
              </Link>
            </Stack>
          </Card>

          <Stack gap="sm">
            <Text variant="subtitle" align="right">تمرین و پیگیری</Text>
            <Card padding="xs">
              <Stack gap="xs">
                <Link href="/program" asChild>
                  <Button accessibilityRole="link" variant="ghost" style={styles.shortcut} icon={ClipboardList} trailingIcon={ForwardArrow}>برنامهٔ تمرینی من</Button>
                </Link>
                <Link href="/weight-progress" asChild>
                  <Button accessibilityRole="link" variant="ghost" style={styles.shortcut} icon={ChartNoAxesCombined} trailingIcon={ForwardArrow}>روند وزن من</Button>
                </Link>
              </Stack>
            </Card>
          </Stack>
        </Stack>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = ({ colors, spacing }: AppTheme) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 640, alignSelf: "center", padding: spacing.lg },
  identity: { alignItems: "center" },
  identityCopy: { flex: 1 },
  phone: { writingDirection: "ltr" },
  shortcut: { justifyContent: "space-between" },
});
