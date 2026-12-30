import type { Metadata } from "next";
import { StaffAccess } from "@/components/staff/auth";

export const metadata: Metadata = {
  title: "ثبت‌نام کارکنان",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <StaffAccess mode="signup" />;
}
