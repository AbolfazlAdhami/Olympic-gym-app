import type { FormikErrors } from "formik";
import type { AccountProfile, ProfileInput } from "./account.api";

export type ProfileFormValues = Omit<ProfileInput, "age" | "heightCm"> & { age: string; heightCm: string };

export function profileFormValues(profile: AccountProfile | null): ProfileFormValues {
  return {
    name: profile?.name ?? "",
    age: profile ? String(profile.age) : "",
    heightCm: profile ? String(profile.heightCm) : "",
    experience: profile?.experience ?? "beginner",
    goal: profile?.goal ?? "muscle_gain",
  };
}

function parseInteger(value: string): number {
  const digits = value.trim()
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
  return /^\d+$/.test(digits) ? Number(digits) : NaN;
}

export function profilePayload(values: ProfileFormValues): ProfileInput {
  return { ...values, name: values.name.trim(), age: parseInteger(values.age), heightCm: parseInteger(values.heightCm) };
}

export function validateProfile(values: ProfileFormValues): FormikErrors<ProfileFormValues> {
  const { name, age, heightCm } = profilePayload(values);
  const errors: FormikErrors<ProfileFormValues> = {};
  if (name.length < 2 || name.length > 60) errors.name = "نام باید بین ۲ تا ۶۰ نویسه باشد.";
  if (!Number.isInteger(age) || age < 16 || age > 100) errors.age = "سن باید بین ۱۶ تا ۱۰۰ باشد.";
  if (!Number.isInteger(heightCm) || heightCm < 100 || heightCm > 250) errors.heightCm = "قد باید بین ۱۰۰ تا ۲۵۰ باشد.";
  return errors;
}
