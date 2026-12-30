import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { isProgramSummary, requireStaff, staffRequest } from "@/lib/staff";
import { staffLogout } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageSize, readCatalogExercises } from "@/lib/catalog";
import { ProgramDraft } from "./program-draft";
import { SavedPrograms } from "./saved-programs";
import {
  coachWorkspaceLink, coachWorkspacePath, maxProgramPage, programPageSize, readCoachWorkspaceFilters, type CoachWorkspaceQuery,
} from "./workspace-filters";

export const metadata: Metadata = {
  title: "برنامه‌نویسی مربی",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const number = new Intl.NumberFormat("fa-IR");

export default async function CoachPage({ searchParams }: { searchParams: Promise<CoachWorkspaceQuery> }) {
  const role = await requireStaff();
  const filters = readCoachWorkspaceFilters(await searchParams);
  const { catalogSearch, catalogPage, programQuery, programPage } = filters;
  const programParams = new URLSearchParams({
    q: programQuery,
    offset: String((programPage - 1) * programPageSize),
    limit: String(programPageSize + 1),
  });
  const [exercises, programResult] = await Promise.all([
    readCatalogExercises(catalogSearch, catalogPage),
    staffRequest(`staff/programs?${programParams}`),
  ]);
  const programRows = Array.isArray(programResult.data) && programResult.data.every(isProgramSummary) ? programResult.data : null;
  const programs = programRows?.slice(0, programPageSize);
  const hasNextProgramPage = programPage < maxProgramPage && (programRows?.length ?? 0) > programPageSize;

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
        <h1 className="text-3xl font-bold sm:text-4xl">{role === "coach" ? "داشبورد مربی" : "برنامه‌های تمرینی"}</h1>
        <nav className="flex flex-wrap gap-4" aria-label="ناوبری برنامه‌های تمرینی">
          {role === "coach" && <Link className="text-primary-text underline" href="/admin/coach/students">شاگردان من</Link>}
          <a className="text-primary-text underline" href="#programs-title">برنامه‌های ذخیره‌شده</a>
          <a className="text-primary-text underline" href="#program-builder">حرکات و ساخت برنامه</a>
        </nav>
      </header>

      <SavedPrograms filters={filters} programs={programs} hasNextProgramPage={hasNextProgramPage} />

      <h2 className="text-xl font-bold" id="program-builder">حرکات و ساخت برنامه</h2>
      <Form action={coachWorkspacePath} className="grid max-w-lg gap-1">
        {programQuery && <input type="hidden" name="program" value={programQuery} />}
        {programPage > 1 && <input type="hidden" name="programPage" value={programPage} />}
        <label htmlFor="exercise-query" className="font-bold">
          جست‌وجوی حرکات
        </label>
        <div className="flex gap-2">
          <Input id="exercise-query" name="q" key={catalogSearch} defaultValue={catalogSearch} maxLength={100} />
          <Button type="submit">جست‌وجو</Button>
        </div>
      </Form>

      <ProgramDraft exercises={exercises?.items ?? null} />

      {exercises && (catalogPage > 1 || catalogPage * pageSize < exercises.total) && (
        <nav className="flex flex-wrap gap-4 text-sm" aria-label="صفحه‌بندی حرکات">
          {catalogPage > 1 && (
            <Link className="text-primary-text underline" href={coachWorkspaceLink(filters, { catalogPage: catalogPage - 1 })} prefetch={false}>
              صفحهٔ قبل
            </Link>
          )}
          <span>صفحهٔ {number.format(catalogPage)}</span>
          {catalogPage * pageSize < exercises.total && (
            <Link className="text-primary-text underline" href={coachWorkspaceLink(filters, { catalogPage: catalogPage + 1 })} prefetch={false}>
              صفحهٔ بعد
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}
