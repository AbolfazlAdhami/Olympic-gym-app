import type { Metadata } from "next";
import { CoachDashboard } from "@/components/staff/programs";

export const metadata: Metadata = {
  title: "برنامه‌نویسی مربی",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: PageProps<"/admin/coach">) {
  return <CoachDashboard searchParams={await searchParams} />;
}
