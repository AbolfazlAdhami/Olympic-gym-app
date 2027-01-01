import { isRecord } from "@/utils";

export const coachingModes = {
  in_person: "حضوری",
  online: "آنلاین",
  hybrid: "حضوری و آنلاین",
} as const;

export type CoachApplicationDetails = {
  fullName: string;
  city: string;
  coachingMode: keyof typeof coachingModes;
  specialty: string;
  experienceYears: number;
  bio: string;
  certificate?: string | null;
};

export type CoachApplicationFields = Omit<CoachApplicationDetails, "coachingMode" | "experienceYears" | "certificate"> & {
  coachingMode: string;
  experienceYears: string;
  certificate: string;
};

export const applicationTextLimits = { fullName: 100, city: 80, specialty: 120, bio: 600, certificate: 200 } as const;

export function validApplicationText(value: unknown, max: number): value is string {
  return typeof value === "string" && value.trim().length >= 2 && value.trim().length <= max;
}

export function isCoachingMode(value: unknown): value is CoachApplicationDetails["coachingMode"] {
  return typeof value === "string" && Object.hasOwn(coachingModes, value);
}

function isExperience(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 60;
}

export function readExperience(value: unknown): number | undefined {
  if (typeof value !== "string" || !/^\d{1,2}$/.test(value.trim())) return undefined;
  const years = Number(value.trim());
  return isExperience(years) ? years : undefined;
}

export function isCoachApplicationDetails(value: unknown): value is CoachApplicationDetails {
  return isRecord(value)
    && validApplicationText(value.fullName, applicationTextLimits.fullName)
    && validApplicationText(value.city, applicationTextLimits.city)
    && isCoachingMode(value.coachingMode)
    && validApplicationText(value.specialty, applicationTextLimits.specialty)
    && isExperience(value.experienceYears)
    && validApplicationText(value.bio, applicationTextLimits.bio)
    && (value.certificate == null || validApplicationText(value.certificate, applicationTextLimits.certificate));
}

export function readCoachApplication(form: FormData): CoachApplicationDetails | null {
  const text = (field: keyof CoachApplicationFields) => {
    const value = form.get(field);
    return typeof value === "string" ? value.trim() : value;
  };
  const details = {
    fullName: text("fullName"),
    city: text("city"),
    coachingMode: text("coachingMode"),
    specialty: text("specialty"),
    experienceYears: readExperience(text("experienceYears")),
    bio: text("bio"),
    certificate: text("certificate") || null,
  };
  return isCoachApplicationDetails(details) ? details : null;
}
