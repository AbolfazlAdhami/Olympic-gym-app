import type { Metadata } from "next";
import { CoachRegistrationForm } from "@/components/staff/auth";

export const metadata: Metadata = {
  title: "ثبت‌نام مربی",
  robots: { index: false, follow: false },
};

export default async function Page({ searchParams }: PageProps<"/admin/coach-signup">) {
  const complete = (await searchParams).complete === "1";
  return <CoachRegistrationForm key={String(complete)} complete={complete} />;
}
