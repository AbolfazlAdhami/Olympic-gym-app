import type { Metadata } from "next";
import { StaffAccess } from "../staff-access";

export const metadata: Metadata = {
  title: "ثبت‌نام مربی",
  robots: { index: false, follow: false },
};

export default function CoachSignupPage() {
  return <StaffAccess mode="coach" />;
}
