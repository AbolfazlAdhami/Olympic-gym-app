import Link from "next/link";
import { FormMessage } from "@ui";
import { requireStaff } from "@/lib/staff/session";
import { AccountDirectory } from "./account-directory";
import { StudentAssignmentForm } from "./student-assignment-form";

const messages = {
  assign: "شاگرد به مربی اختصاص داده شد.",
  remove: "ارتباط شاگرد و مربی حذف شد.",
};

export default async function AdminUsersPage({ searchParams }: { searchParams: { role?: string | string[]; page?: string | string[]; assignment?: string | string[] } }) {
  await requireStaff(true);
  const { role, page, assignment } = searchParams;
  const coachesOnly = role === "coach";
  const message = typeof assignment === "string" && Object.hasOwn(messages, assignment) ? messages[assignment as keyof typeof messages] : null;

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-10 md:px-8">
      <header className="grid gap-3">
        <Link className="text-primary-text underline" href="/admin">
          داشبورد مدیریت
        </Link>
        <h1 className="text-3xl font-bold">{coachesOnly ? "مربی‌ها" : "کاربران"}</h1>
        <nav className="flex gap-4" aria-label="فهرست حساب‌ها">
          <Link className="text-primary-text underline" href="/admin/users" aria-current={!coachesOnly ? "page" : undefined}>
            همهٔ حساب‌ها
          </Link>
          <Link className="text-primary-text underline" href="/admin/users?role=coach" aria-current={coachesOnly ? "page" : undefined}>
            مربی‌ها
          </Link>
        </nav>
      </header>
      <AccountDirectory kind={coachesOnly ? "coaches" : "users"} requestedPage={page} />
      <section className="grid max-w-lg gap-3" aria-labelledby="assignment-title">
        <h2 className="text-xl font-bold" id="assignment-title">
          مدیریت شاگردان مربی
        </h2>
        <StudentAssignmentForm />
        {message && <FormMessage>{message}</FormMessage>}
      </section>
    </main>
  );
}
