import type { Metadata } from "next";
import { StaffAccess } from "@features/staff/auth";

export const metadata: Metadata = {
  title: "ثبت‌نام مربی",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <StaffAccess mode="coach" />;
}
