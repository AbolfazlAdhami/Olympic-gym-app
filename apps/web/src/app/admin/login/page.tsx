import type { Metadata } from "next";
import { StaffAccess } from "../staff-access";

export const metadata: Metadata = {
  title: "ورود کارکنان",
  robots: { index: false, follow: false },
};

export default async function StaffLoginPage({ searchParams }: { searchParams: Promise<{ activated?: string }> }) {
  return <StaffAccess mode="login" activated={(await searchParams).activated === "1"} />;
}
