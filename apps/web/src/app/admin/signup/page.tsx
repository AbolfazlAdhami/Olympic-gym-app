import type { Metadata } from "next";
import { StaffAccess } from "../staff-access";

export const metadata: Metadata = {
  title: "ثبت‌نام کارکنان",
  robots: { index: false, follow: false },
};

export default function StaffSignupPage() {
  return <StaffAccess mode="signup" />;
}
