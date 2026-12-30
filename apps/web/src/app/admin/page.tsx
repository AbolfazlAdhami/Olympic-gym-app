import type { Metadata } from "next";
import { AdminDashboard } from "@/components/staff/admin";

export const metadata: Metadata = {
  title: "داشبورد مدیریت",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: PageProps<"/admin">) {
  return <AdminDashboard searchParams={await searchParams} />;
}
