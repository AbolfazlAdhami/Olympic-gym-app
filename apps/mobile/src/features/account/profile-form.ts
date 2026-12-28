import type { FormikErrors } from "formik";
import { PROFILE_WEIGHT_KG } from "@gym-app/shared";
import type { AccountProfile, ProfileInput } from "./account.api";

export const profileMetrics = {
  age: { min: 16, max: 100, start: 25 },
  heightCm: { min: 100, max: 250, start: 175 },
  weightKg: { ...PROFILE_WEIGHT_KG, start: 75 },
} as const;

export type ProfileFormValues = Omit<ProfileInput, "age" | "heightCm" | "weightKg"> & {
  age: number | null;
  heightCm: number | null;
  weightKg: number | null;
};

export function profileFormValues(profile: AccountProfile | null): ProfileFormValues {
  return {
    name: profile?.name ?? "",
    age: profile?.age ?? null,
    heightCm: profile?.heightCm ?? null,
    weightKg: profile?.weightKg ?? null,
    experience: profile?.experience ?? "beginner",
    goal: profile?.goal ?? "muscle_gain",
  };
}

export function profilePayload(values: ProfileFormValues): ProfileInput | null {
  const { age, heightCm, weightKg } = values;
  if (!isMetricValue(age, profileMetrics.age) || !isMetricValue(heightCm, profileMetrics.heightCm)) return null;
  if (weightKg !== null && !isMetricValue(weightKg, profileMetrics.weightKg)) return null;
  return { ...values, name: values.name.trim(), age, heightCm };
}

export function validateProfile(values: ProfileFormValues): FormikErrors<ProfileFormValues> {
  const { name, age, heightCm, weightKg } = values;
  const errors: FormikErrors<ProfileFormValues> = {};
  if (name.trim().length < 2 || name.trim().length > 60) errors.name = "نام باید بین ۲ تا ۶۰ نویسه باشد.";
  if (!isMetricValue(age, profileMetrics.age)) errors.age = "سن را بین ۱۶ تا ۱۰۰ سال انتخاب کن.";
  if (!isMetricValue(heightCm, profileMetrics.heightCm)) errors.heightCm = "قد را بین ۱۰۰ تا ۲۵۰ سانتی‌متر انتخاب کن.";
  if (weightKg !== null && !isMetricValue(weightKg, profileMetrics.weightKg)) errors.weightKg = "وزن را بین ۲۰ تا ۴۰۰ کیلوگرم انتخاب کن.";
  return errors;
}

function isMetricValue(value: number | null, { min, max }: { min: number; max: number }): value is number {
  return value !== null && Number.isInteger(value) && value >= min && value <= max;
}

export const rulerTickSpacing = 12;

export function metricRulerPosition(origin: number, offset: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, origin + offset / rulerTickSpacing));
}
