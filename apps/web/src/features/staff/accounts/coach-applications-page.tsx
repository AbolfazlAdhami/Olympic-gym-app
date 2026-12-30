import Link from "next/link";
import { FormMessage } from "@ui";
import { requireStaff } from "@features/staff/auth/staff-session";
import { AccountDirectory } from "./account-directory";

export default async function CoachApplicationsPage({ searchParams }: { searchParams: { page?: string | string[]; result?: string | string[] } }) {
  await requireStaff(true);
  const { page, result } = searchParams;
  return (
    <main className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-10 md:px-8">
      <header className="grid gap-3">
        <Link className="text-primary-text underline" href="/admin">
          داشبورد مدیریت
        </Link>
        <h1 className="text-3xl font-bold">درخواست‌های مربی‌گری</h1>
      </header>
      {result === "approved" && <FormMessage>درخواست تأیید شد. مربی اکنون می‌تواند وارد داشبورد شود.</FormMessage>}
      {result === "error" && <FormMessage tone="error">تأیید درخواست انجام نشد. دوباره تلاش کنید.</FormMessage>}
      <AccountDirectory kind="coach-applications" requestedPage={page} />
    </main>
  );
}
