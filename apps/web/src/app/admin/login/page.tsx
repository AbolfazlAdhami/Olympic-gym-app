import type { Metadata } from "next";
import { StaffAccess } from "@/components/staff/auth";

export const metadata: Metadata = {
  title: "ورود کارکنان",
  robots: { index: false, follow: false },
};

export default async function Page({ searchParams }: PageProps<"/admin/login">) {
  const { registered, applied } = await searchParams;
  return <StaffAccess mode="login" registered={registered === "1"} applied={applied === "1"} />;
}
