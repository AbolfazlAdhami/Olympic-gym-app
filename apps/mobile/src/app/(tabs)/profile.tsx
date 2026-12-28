import { StyleSheet, ScrollView } from "react-native";
import { ArrowLeft, UserRound } from "lucide-react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, Stack, Text } from "../../components/ui";
import { useAppSelector } from "../../store";
import { useThemedStyles, type AppTheme } from "../../styles/useThemedStyles";

export default function ProfileScreen() {
  const [theme, styles] = useThemedStyles(createStyles);
  const router = useRouter();
  const user = useAppSelector((state) => state.account.user);

  return (
    <SafeAreaView edges={["top"]} style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <Stack gap="lg">
          <Text variant="heading" align="right">پروفایل من</Text>
          <Card padding="lg">
            <Stack gap="md">
              <Stack axis="horizontal" style={styles.identity}>
                <Card variant="accent" padding="sm">
                  <UserRound accessible={false} color={theme.colors.primaryText} size={27} />
                </Card>
                <Stack gap="xxs" style={styles.identityCopy}>
                  <Text variant="subtitle" align="right">حساب المپیک</Text>
                  {user ? <Text tone="muted" align="right" style={styles.phone}>{user.phoneE164}</Text> : null}
                </Stack>
              </Stack>
              <Button fullWidth trailingIcon={ArrowLeft} onPress={() => router.push("/account")}>مدیریت حساب</Button>
            </Stack>
          </Card>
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
});
