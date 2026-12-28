import { useCallback, useEffect, useRef, useState, type PropsWithChildren } from "react";
import { useFormik, type FormikErrors } from "formik";
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextInput, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Link, Redirect, useFocusEffect, useRouter } from "expo-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { InputOTP } from "../components/ui/input-otp";
import { LockKeyhole, Smartphone } from "lucide-react-native";
import { loadAccountProfile, requestPhoneVerification, saveAccountProfile, type AccountProfile } from "../features/account/account.api";
import { canEnterApp } from "../features/account/account-access";
import { accountDebug } from "../features/account/account.debug";
import { accountErrorMessage } from "../features/account/account-errors";
import { profileFormValues, profileMetrics, profilePayload, validateProfile } from "../features/account/profile-form";
import { ProfileMetricSlider } from "../features/account/profile-metric-slider";
import { logIn, logOut, verifyPhone } from "../features/account/account.slice";
import { useAppDispatch, useAppSelector } from "../store";
import { useThemedStyles, type AppTheme } from "../styles/useThemedStyles";

type Credentials = { phone: string; password: string; confirmPassword: string };

function AccountScrollView({
  children,
  pageStyle,
  contentStyle,
}: PropsWithChildren<{
  pageStyle: StyleProp<ViewStyle>;
  contentStyle: StyleProp<ViewStyle>;
}>) {
  return (
    <SafeAreaView style={pageStyle} edges={["top", "bottom"]}>
      <KeyboardAvoidingView behavior={Platform.OS === "android" ? "height" : undefined} style={viewportStyle}>
        <ScrollView style={viewportStyle} contentContainerStyle={contentStyle} automaticallyAdjustKeyboardInsets={Platform.OS === "ios"} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const viewportStyle = { flex: 1 } as const;

export default function AccountScreen({ initialMode }: { initialMode?: "signup" | "login" }) {
  const [theme, styles] = useThemedStyles(createStyles);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const account = useAppSelector((state) => state.account);
  const { user, status } = account;
  const mode = initialMode ?? "login";
  const passwordInput = useRef<TextInput>(null);
  const confirmationInput = useRef<TextInput>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [profileResult, setProfileResult] = useState<{
    userId: string;
    profile: AccountProfile | null;
    failed?: boolean;
  }>();
  const [profileRetry, setProfileRetry] = useState(0);
  const verifiedUserId = !initialMode && user?.phoneVerifiedAt ? user.id : undefined;
  const loadedProfile = profileResult?.userId === verifiedUserId ? profileResult : undefined;
  const profile = loadedProfile?.profile ?? null;

  useFocusEffect(useCallback(() => { setProfileRetry((current) => current + 1); }, []));

  useEffect(() => {
    if (!verifiedUserId || profileRetry === 0) return;
    let active = true;
    void loadAccountProfile()
      .then((saved) => {
        if (active) setProfileResult({ userId: verifiedUserId, profile: saved });
      })
      .catch(() => {
        if (active) setProfileResult({ userId: verifiedUserId, profile: null, failed: true });
      });
    return () => {
      active = false;
    };
  }, [verifiedUserId, profileRetry]);

  const credentials = useFormik<Credentials>({
    initialValues: { phone: "", password: "", confirmPassword: "" },
    validate(values) {
      const errors: FormikErrors<Credentials> = {};
      if (!values.phone.trim()) errors.phone = "شمارهٔ همراه را وارد کن.";
      if (!values.password) errors.password = "رمز عبور را وارد کن.";
      else if (mode === "signup" && Array.from(values.password).length < 12) {
        errors.password = "رمز عبور باید دست‌کم ۱۲ نویسه داشته باشد.";
      }
      if (mode === "signup" && values.password !== values.confirmPassword) {
        errors.confirmPassword = "رمز عبور و تکرار آن یکسان نیستند.";
      }
      return errors;
    },
    async onSubmit({ phone, password }, { resetForm }) {
      accountDebug("form.validated", { mode });
      Keyboard.dismiss();
      setError("");
      try {
        await dispatch(logIn({ mode, phone: phone.trim(), password })).unwrap();
        accountDebug("auth.completed", { mode });
        resetForm();
        setShowPassword(false);
      } catch (reason: unknown) {
        accountDebug("auth.failed", { mode });
        setError(accountErrorMessage(reason, "ورود انجام نشد."));
      }
    },
  });

  function submitCredentials() {
    if (credentials.isSubmitting) return;
    accountDebug("form.submitted", { mode });
    void credentials.submitForm();
  }

  const profileForm = useFormik({
    initialValues: profileFormValues(profile),
    enableReinitialize: true,
    validate: validateProfile,
    async onSubmit(values, { resetForm }) {
      const payload = profilePayload(values);
      if (!verifiedUserId || !payload) return;
      setError("");
      try {
        const { weightKg, ...fields } = payload;
        const saved = await saveAccountProfile(weightKg === (profile?.weightKg ?? null) ? fields : payload);
        setProfileResult({ userId: verifiedUserId, profile: saved });
        resetForm({ values: profileFormValues(saved) });
      } catch (reason: unknown) {
        setError(reason instanceof Error ? reason.message : "ذخیرهٔ اطلاعات انجام نشد.");
      }
    },
  });

  const verification = useFormik({
    initialValues: { code: "" },
    async onSubmit({ code }, { resetForm }) {
      accountDebug("verification.confirm_started");
      setError("");
      try {
        await dispatch(verifyPhone(code)).unwrap();
        accountDebug("verification.confirmed");
        resetForm();
      } catch (reason: unknown) {
        accountDebug("verification.confirm_failed");
        setError(accountErrorMessage(reason, "کد تأیید نشد."));
      }
    },
  });

  async function sendCode(): Promise<void> {
    accountDebug("verification.request_started");
    setBusy(true);
    setError("");
    try {
      await requestPhoneVerification();
      accountDebug("verification.request_completed");
    } catch (reason: unknown) {
      accountDebug("verification.request_failed");
      setError(accountErrorMessage(reason, "ارسال کد انجام نشد."));
    } finally {
      setBusy(false);
    }
  }

  async function logout(): Promise<void> {
    setBusy(true);
    setError("");
    try {
      await dispatch(logOut()).unwrap();
      setProfileResult(undefined);
      verification.resetForm();
      router.replace("/");
    } catch {
      setError("خروج انجام نشد. دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }

  const { experience, goal } = profileForm.values;
  const feedback = error ? (
    <View style={styles.errorBox}>
      <Ionicons name="alert-circle-outline" size={20} color={theme.colors.danger} />
      <Text accessibilityRole="alert" style={styles.error}>
        {error}
      </Text>
    </View>
  ) : null;

  if (initialMode && canEnterApp(account)) return <Redirect href="/(tabs)" />;

  return (
    <AccountScrollView pageStyle={styles.page} contentStyle={styles.content}>
      <View style={styles.topBar}>
        <Pressable accessibilityRole="button" accessibilityLabel="بازگشت" onPress={() => (router.canGoBack() ? router.back() : router.replace(user ? "/(tabs)" : "/"))} style={styles.back}>
          <Ionicons name="arrow-forward" size={20} color={theme.colors.text} />
        </Pressable>
        <Text style={styles.brand}>
          OLYMPIC<Text style={styles.brandDot}>.</Text>
        </Text>
      </View>
      <View style={styles.heading}>
        <View pointerEvents="none" style={styles.heroRail} />
        <View pointerEvents="none" style={[styles.heroRail, styles.heroRailInner]} />
        <View style={styles.heroIcon}>
          <Ionicons name={user ? (user.phoneVerifiedAt ? "fitness-outline" : "shield-checkmark-outline") : "barbell-outline"} size={30} color={theme.colors.onPrimary} />
        </View>
        <Text style={styles.title}>{user ? (user.phoneVerifiedAt ? "پروفایل تمرینت" : "حساب المپیک") : mode === "login" ? "خوش برگشتی!" : "حساب المپیک بساز"}</Text>
        {!user && <Text style={styles.description}>{mode === "login" ? "وارد شو و تمرینت را ادامه بده." : "با شمارهٔ همراهت ثبت‌نام کن."}</Text>}
      </View>
      {busy || status === "loading" ? (
        <ActivityIndicator color={theme.colors.primary} />
      ) : user && !user.phoneVerifiedAt ? (
        <View style={styles.panel}>
          <Text style={styles.text}>شمارهٔ همراه: {user.phoneE164}</Text>
          {__DEV__ && (
            <>
              <Text style={styles.description}>کد تأیید آزمایشی در ترمینال API نمایش داده می‌شود و ۱۰ دقیقه اعتبار دارد.</Text>
              <InputOTP accessibilityLabel="کد تأیید شش‌رقمی" onChangeText={verification.handleChange("code")} slotStyle={styles.codeSlot} value={verification.values.code} disabled={verification.isSubmitting} />
              <Button loading={verification.isSubmitting} disabled={verification.values.code.length !== 6} onPress={() => void verification.submitForm()}>
                تأیید آزمایشی شماره
              </Button>
              <Pressable accessibilityRole="button" disabled={verification.isSubmitting} onPress={() => void sendCode()}>
                <Text style={styles.link}>دریافت کد آزمایشی</Text>
              </Pressable>
            </>
          )}
          {feedback}
          <Button variant="outline" disabled={verification.isSubmitting} onPress={() => void logout()}>
            خروج از حساب
          </Button>
        </View>
      ) : user && !loadedProfile ? (
        <ActivityIndicator accessibilityLabel="در حال دریافت پروفایل" color={theme.colors.primary} />
      ) : user && loadedProfile?.failed ? (
        <View style={styles.panel}>
          <Text accessibilityRole="alert" style={styles.error}>
            پروفایل بارگذاری نشد.
          </Text>
          <Button
            onPress={() => {
              setProfileResult(undefined);
              setProfileRetry((attempt) => attempt + 1);
            }}
          >
            تلاش دوباره
          </Button>
          <Button variant="outline" onPress={() => void logout()}>
            خروج از حساب
          </Button>
        </View>
      ) : user ? (
        <View style={styles.panel}>
          <Text style={styles.text}>شمارهٔ تأییدشده: {user.phoneE164}</Text>
          <Text style={styles.description}>{profile ? "اطلاعات ثبت‌شده؛ می‌توانی ویرایش کنی." : "اطلاعات اولیه‌ات را کامل کن."}</Text>
          <Text style={styles.fieldLabel}>نام</Text>
          <Input
            accessibilityLabel="نام"
            onChangeText={profileForm.handleChange("name")}
            onBlur={profileForm.handleBlur("name")}
            error={profileForm.touched.name ? profileForm.errors.name : undefined}
            disabled={profileForm.isSubmitting}
            placeholder="اسم"
            inputStyle={styles.inputText}
            variant="outline"
            value={profileForm.values.name}
          />
          <ProfileMetricSlider
            label="سن"
            unit="سال"
            {...profileMetrics.age}
            value={profileForm.values.age}
            disabled={profileForm.isSubmitting}
            error={profileForm.touched.age ? profileForm.errors.age : undefined}
            onChange={(value) => void profileForm.setFieldValue("age", value)}
          />
          <ProfileMetricSlider
            label="قد"
            unit="سانتی‌متر"
            {...profileMetrics.heightCm}
            value={profileForm.values.heightCm}
            disabled={profileForm.isSubmitting}
            error={profileForm.touched.heightCm ? profileForm.errors.heightCm : undefined}
            onChange={(value) => void profileForm.setFieldValue("heightCm", value)}
          />
          <ProfileMetricSlider
            label="وزن فعلی (اختیاری)"
            unit="کیلوگرم"
            {...profileMetrics.weightKg}
            value={profileForm.values.weightKg}
            disabled={profileForm.isSubmitting}
            error={profileForm.touched.weightKg ? profileForm.errors.weightKg : undefined}
            onChange={(value) => void profileForm.setFieldValue("weightKg", value)}
          />
          {profileForm.values.weightKg !== null ? (
            <Pressable
              accessibilityRole="button" disabled={profileForm.isSubmitting} style={styles.clearWeight}
              onPress={() => void profileForm.setFieldValue("weightKg", null)}
            >
              <Text style={styles.link}>پاک‌کردن وزن فعلی</Text>
            </Pressable>
          ) : null}
          {profile ? (
            <Link href="/weight-progress" asChild>
              <Pressable accessibilityRole="link" style={styles.clearWeight}>
                <Text style={styles.link}>مشاهدهٔ روند وزن</Text>
              </Pressable>
            </Link>
          ) : null}
          <Text style={styles.text}>سابقهٔ تمرین</Text>
          <View style={styles.choices}>
            {(
              [
                ["beginner", "تازه‌کار"],
                ["intermediate", "متوسط"],
                ["advanced", "پیشرفته"],
              ] as const
            ).map(([value, label]) => (
              <Pressable
                key={value}
                style={[styles.choice, experience === value && styles.choiceSelected]}
                accessibilityRole="radio"
                accessibilityState={{ selected: experience === value }}
                disabled={profileForm.isSubmitting}
                onPress={() => void profileForm.setFieldValue("experience", value)}
              >
                <Text style={[styles.choiceText, experience === value && styles.choiceTextSelected]}>
                  {experience === value ? "✓ " : ""}
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.text}>هدف تمرین</Text>
          <View style={styles.choices}>
            {(
              [
                ["muscle_gain", "عضله‌سازی"],
                ["fat_loss", "کاهش چربی"],
                ["strength", "افزایش قدرت"],
                ["general_fitness", "تناسب اندام"],
              ] as const
            ).map(([value, label]) => (
              <Pressable
                key={value}
                style={[styles.choice, goal === value && styles.choiceSelected]}
                accessibilityRole="radio"
                accessibilityState={{ selected: goal === value }}
                disabled={profileForm.isSubmitting}
                onPress={() => void profileForm.setFieldValue("goal", value)}
              >
                <Text style={[styles.choiceText, goal === value && styles.choiceTextSelected]}>
                  {goal === value ? "✓ " : ""}
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
          {feedback}
          <Button loading={profileForm.isSubmitting} onPress={() => void profileForm.submitForm()}>
            ذخیرهٔ اطلاعات
          </Button>
          <Pressable accessibilityRole="button" disabled={profileForm.isSubmitting} onPress={() => void logout()}>
            <Text style={styles.link}>خروج از حساب</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.panel}>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>شمارهٔ همراه</Text>
            <Input
              icon={Smartphone}
              accessibilityLabel="شمارهٔ موبایل"
              disabled={credentials.isSubmitting}
              autoComplete="tel"
              keyboardType="phone-pad"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => passwordInput.current?.focus()}
              onChangeText={credentials.handleChange("phone")}
              onBlur={credentials.handleBlur("phone")}
              error={credentials.touched.phone ? credentials.errors.phone : undefined}
              placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              inputStyle={styles.inputText}
              variant="outline"
              value={credentials.values.phone}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>رمز عبور</Text>
            <Input
              ref={passwordInput}
              icon={LockKeyhole}
              accessibilityLabel="رمز عبور"
              disabled={credentials.isSubmitting}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              returnKeyType={mode === "signup" ? "next" : "go"}
              submitBehavior="submit"
              onSubmitEditing={() => {
                if (mode === "signup") confirmationInput.current?.focus();
                else submitCredentials();
              }}
              onChangeText={credentials.handleChange("password")}
              onBlur={credentials.handleBlur("password")}
              error={credentials.touched.password ? credentials.errors.password : undefined}
              placeholder="رمز عبورت را وارد کن"
              inputStyle={styles.inputText}
              variant="outline"
              secureTextEntry={!showPassword}
              rightComponent={
                <Pressable accessibilityRole="button" accessibilityLabel={showPassword ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"} onPress={() => setShowPassword(!showPassword)} hitSlop={6} style={styles.passwordToggle}>
                  <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={21} color={theme.colors.textMuted} />
                </Pressable>
              }
              value={credentials.values.password}
            />
            {mode === "signup" && <Text style={styles.hint}>حداقل ۱۲ نویسه</Text>}
          </View>
          {mode === "signup" && (
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>تکرار رمز عبور</Text>
              <Input
                ref={confirmationInput}
                icon={LockKeyhole}
                accessibilityLabel="تکرار رمز عبور"
                disabled={credentials.isSubmitting}
                autoComplete="new-password"
                returnKeyType="go"
                submitBehavior="submit"
                onSubmitEditing={submitCredentials}
                onChangeText={credentials.handleChange("confirmPassword")}
                onBlur={credentials.handleBlur("confirmPassword")}
                error={credentials.touched.confirmPassword ? credentials.errors.confirmPassword : undefined}
                placeholder="تکرار رمز عبور"
                inputStyle={styles.inputText}
                variant="outline"
                secureTextEntry={!showPassword}
                value={credentials.values.confirmPassword}
              />
            </View>
          )}
          {feedback}
          <Button size="lg" loading={credentials.isSubmitting} onPress={submitCredentials}>
            {mode === "login" ? "ورود به حساب" : "ساخت حساب"}
          </Button>
          <Pressable
            accessibilityRole="button"
            disabled={credentials.isSubmitting}
            onPress={() => {
              setError("");
              router.replace(mode === "login" ? "/register" : "/login");
            }}
          >
            <Text style={styles.switchText}>
              {mode === "login" ? "هنوز حساب نداری؟  " : "از قبل حساب داری؟  "}
              <Text style={styles.link}>{mode === "login" ? "ثبت‌نام کن" : "وارد شو"}</Text>
            </Text>
          </Pressable>
        </View>
      )}
    </AccountScrollView>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: theme.colors.background },
    content: { flexGrow: 1, width: "100%", maxWidth: 520, alignSelf: "center", padding: 20, paddingBottom: 40, gap: 18 },
    topBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    back: { width: 42, height: 42, borderRadius: 14, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface, alignItems: "center", justifyContent: "center" },
    brand: { color: theme.colors.text, fontSize: 16, fontFamily: "Vazirmatn_700Bold", letterSpacing: 2 },
    brandDot: { color: theme.colors.primary },
    heading: { gap: 7, alignItems: "flex-end", padding: 22, borderRadius: 26, overflow: "hidden", backgroundColor: theme.colors.surfaceRaised },
    heroRail: { position: "absolute", left: -28, top: -110, height: 300, width: 122, borderRadius: 36, backgroundColor: theme.colors.primaryMuted, transform: [{ rotate: "28deg" }] },
    heroRailInner: { left: -47, backgroundColor: theme.colors.surface, width: 102 },
    heroIcon: { width: 52, height: 52, borderRadius: 17, justifyContent: "center", alignItems: "center", backgroundColor: theme.colors.primary, marginBottom: 4 },
    title: { color: theme.colors.text, fontSize: 30, lineHeight: 44, fontFamily: "Vazirmatn_700Bold", textAlign: "right" },
    description: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_400Regular", textAlign: "right", lineHeight: 26 },
    panel: { padding: 18, backgroundColor: theme.colors.surface, borderRadius: 26, borderWidth: 1, borderColor: theme.colors.border, gap: 15 },
    field: { gap: 6 },
    fieldLabel: { color: theme.colors.text, fontFamily: "Vazirmatn_600SemiBold", textAlign: "right", fontSize: 13 },
    hint: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_400Regular", textAlign: "right", fontSize: 12 },
    passwordToggle: { minWidth: 32, minHeight: 36, alignItems: "center", justifyContent: "center" },
    codeSlot: { borderRadius: 12, backgroundColor: theme.colors.background },
    text: { color: theme.colors.text, fontFamily: "Vazirmatn_600SemiBold", textAlign: "right" },
    clearWeight: { minHeight: 44, justifyContent: "center", alignSelf: "flex-end" },
    inputText: { textAlign: "right", fontFamily: "Vazirmatn_400Regular" },
    choices: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 },
    choice: { minHeight: 44, justifyContent: "center", paddingHorizontal: 13, paddingVertical: 8, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.background, borderRadius: 14 },
    choiceSelected: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primaryMuted },
    choiceText: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_500Medium", textAlign: "right" },
    choiceTextSelected: { color: theme.colors.primaryText },
    switchText: { color: theme.colors.textMuted, fontFamily: "Vazirmatn_500Medium", textAlign: "center" },
    link: { color: theme.colors.primaryText, fontFamily: "Vazirmatn_500Medium", textAlign: "right" },
    errorBox: { flexDirection: "row-reverse", alignItems: "center", gap: 9, borderRadius: 14, borderWidth: 1, borderColor: theme.colors.danger, backgroundColor: theme.colors.surface, padding: 12 },
    error: { flex: 1, color: theme.colors.danger, textAlign: "right", fontFamily: "Vazirmatn_400Regular" },
  });
