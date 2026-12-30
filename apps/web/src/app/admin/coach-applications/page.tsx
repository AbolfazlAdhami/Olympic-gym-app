import Link from "next/link";
import { requireStaff } from "@/lib/staff";
import { AccountDirectory } from "../account-directory";

export default async function CoachApplicationsPage({ searchParams }: {
  searchParams: Promise<{ page?: string | string[]; result?: string }>;
}) {
  await requireStaff(true);
  const { page, result } = await searchParams;
  return (
    <main className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-10 md:px-8">
      <header className="grid gap-3">
        <Link className="text-primary-text underline" href="/admin">داشبورد مدیریت</Link>
        <h1 className="text-3xl font-bold">درخواست‌های مربی‌گری</h1>
      </header>
      {result === "approved" && <p role="status">درخواست تأیید شد. مربی اکنون می‌تواند وارد داشبورد شود.</p>}
      {result === "error" && <p role="alert">تأیید درخواست انجام نشد. دوباره تلاش کنید.</p>}
      <AccountDirectory kind="coach-applications" requestedPage={page} />
    </main>
  );
}
