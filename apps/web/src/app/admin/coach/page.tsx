import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { isProgramSummary, requireStaff, staffRequest } from "@/lib/staff";
import { staffLogout } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageSize, readCatalogExercises, readCatalogFilters } from "@/lib/catalog";
import { ProgramDraft } from "./program-draft";

export const metadata: Metadata = {
  title: "برنامه‌نویسی مربی",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function CoachPage({ searchParams }: { searchParams: Promise<{ q?: string | string[]; page?: string | string[]; program?: string }> }) {
  const role = await requireStaff();

  const query = await searchParams;
  const { search, page } = readCatalogFilters(query);
  const programQuery = typeof query.program === "string" ? query.program.trim().slice(0, 100) : "";
  const [exercises, programResult] = await Promise.all([readCatalogExercises(search, page), staffRequest(`staff/programs?${new URLSearchParams({ q: programQuery })}`)]);
  const programs = Array.isArray(programResult.data) && programResult.data.every(isProgramSummary) ? programResult.data : null;
  const pageLink = (target: number) => ({
    pathname: "/admin/coach",
    query: { q: search || undefined, page: target, program: programQuery || undefined },
  });
  const number = new Intl.NumberFormat("fa-IR");

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-10 md:px-8">
      <header className="grid gap-3 border-s-4 border-primary ps-5">
        <div className="flex items-center justify-between gap-4">
          <Link href={role === "admin" ? "/admin" : "/"} className="font-bold text-primary-text">
            {role === "admin" ? "داشبورد مدیریت" : "المپیک"}
          </Link>
          <form action={staffLogout}>
            <Button type="submit" variant="outline">
              خروج
            </Button>
          </form>
        </div>
        <h1 className="text-3xl font-bold sm:text-4xl">ساخت برنامهٔ تمرینی</h1>
        <p className="text-muted-foreground">حرکات را از فهرست المپیک انتخاب و برنامه را ذخیره کنید.</p>
      </header>

      <section className="grid gap-3" aria-labelledby="programs-title">
        <h2 id="programs-title">برنامه‌های ذخیره‌شده</h2>
        <Form action="/admin/coach" className="grid max-w-lg gap-1">
          <label htmlFor="program-query">جست‌وجو با نام برنامه</label>
          {search && <input type="hidden" name="q" value={search} />}
          <div className="flex gap-2">
            <Input id="program-query" name="program" key={programQuery} defaultValue={programQuery} maxLength={100} />
            <Button type="submit" variant="outline">
              جست‌وجو
            </Button>
          </div>
        </Form>
        {!programs ? (
          <p className="text-muted-foreground">فهرست برنامه‌ها در دسترس نیست.</p>
        ) : programs.length === 0 ? (
          <p className="text-muted-foreground">برنامه‌ای پیدا نشد.</p>
        ) : (
          <ul className="grid gap-2">
            {programs.map((program) => (
              <li key={program.id}>
                <Link className="text-primary-text underline" href={`/admin/coach/programs/${program.id}`}>
                  {program.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Form action="/admin/coach" className="grid max-w-lg gap-1">
        {programQuery && <input type="hidden" name="program" value={programQuery} />}
        <label htmlFor="exercise-query" className="font-bold">
          جست‌وجوی حرکات
        </label>
        <div className="flex gap-2">
          <Input id="exercise-query" name="q" key={search} defaultValue={search} maxLength={100} />
          <Button type="submit">جست‌وجو</Button>
        </div>
      </Form>

      <ProgramDraft exercises={exercises?.items ?? null} />

      {exercises && (page > 1 || page * pageSize < exercises.total) && (
        <nav className="flex flex-wrap gap-4 text-sm" aria-label="صفحه‌بندی حرکات">
          {page > 1 && (
            <Link className="text-primary-text underline" href={pageLink(page - 1)} prefetch={false}>
              صفحهٔ قبل
            </Link>
          )}
          <span>صفحهٔ {number.format(page)}</span>
          {page * pageSize < exercises.total && (
            <Link className="text-primary-text underline" href={pageLink(page + 1)} prefetch={false}>
              صفحهٔ بعد
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}
