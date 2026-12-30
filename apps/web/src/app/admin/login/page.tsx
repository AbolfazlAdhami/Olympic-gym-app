import type { Metadata } from "next";
import { StaffAccess } from "../staff-access";

export const metadata: Metadata = {
  title: "ورود کارکنان",
  robots: { index: false, follow: false },
};

export default async function StaffLoginPage({ searchParams }: { searchParams: Promise<{ registered?: string; applied?: string }> }) {
  const { registered, applied } = await searchParams;
  return <StaffAccess mode="login" registered={registered === "1"} applied={applied === "1"} />;
}
