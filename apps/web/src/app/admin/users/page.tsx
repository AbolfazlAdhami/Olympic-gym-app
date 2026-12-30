import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireStaff } from "@/lib/staff";
import { setCoachStudent } from "../actions";
import { AccountDirectory } from "../account-directory";

const messages = {
  assign: "شاگرد به مربی اختصاص داده شد.",
  remove: "ارتباط شاگرد و مربی حذف شد.",
  invalid: "شمارهٔ همراه مربی و کاربر را بررسی کنید.",
  unavailable: "سرویس در دسترس نیست. دوباره تلاش کنید.",
};

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ role?: string; page?: string | string[]; assignment?: string }> }) {
  await requireStaff(true);
  const { role, page, assignment } = await searchParams;
  const coachesOnly = role === "coach";
  const message = assignment && Object.hasOwn(messages, assignment) ? messages[assignment as keyof typeof messages] : null;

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
        <form action={setCoachStudent} className="grid gap-3">
          <label className="grid gap-1">
            شمارهٔ همراه مربی
            <Input name="coachPhone" dir="ltr" type="tel" required maxLength={32} />
          </label>
          <label className="grid gap-1">
            شمارهٔ همراه شاگرد
            <Input name="studentPhone" dir="ltr" type="tel" required maxLength={32} />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" name="intent" value="assign">
              اختصاص شاگرد
            </Button>
            <Button type="submit" name="intent" value="remove" variant="outline">
              حذف ارتباط
            </Button>
          </div>
        </form>
        {message && <p role="status">{message}</p>}
      </section>
    </main>
  );
}
