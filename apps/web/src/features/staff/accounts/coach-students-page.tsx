import Link from "next/link";
import { redirect } from "next/navigation";
import { requireStaff } from "@features/staff/auth/staff-session";
import { AccountDirectory } from "./account-directory";

export default async function CoachStudentsPage({ searchParams }: { searchParams: { page?: string | string[] } }) {
  if (await requireStaff() !== "coach") redirect("/admin/users");
  const { page } = searchParams;
  return (
    <main className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-10 md:px-8">
      <header className="grid gap-3">
        <Link className="text-primary-text underline" href="/admin/coach">داشبورد مربی</Link>
        <h1 className="text-3xl font-bold">شاگردان من</h1>
      </header>
      <AccountDirectory kind="students" requestedPage={page} />
    </main>
  );
}
