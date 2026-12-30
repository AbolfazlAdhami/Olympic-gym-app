import Form from "next/form";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ProgramSummary } from "@/lib/staff";
import { coachWorkspaceLink, coachWorkspacePath, type CoachWorkspaceFilters } from "./workspace-filters";

const number = new Intl.NumberFormat("fa-IR");

export function SavedPrograms({ filters, programs, hasNextProgramPage }: {
  filters: CoachWorkspaceFilters;
  programs: ProgramSummary[] | undefined;
  hasNextProgramPage: boolean;
}) {
  const { catalogSearch, catalogPage, programQuery, programPage } = filters;

  return (
    <section className="grid gap-3" aria-labelledby="programs-title">
      <h2 id="programs-title">برنامه‌های ذخیره‌شده</h2>
      <Form action={coachWorkspacePath} className="grid max-w-lg gap-1">
        <label htmlFor="program-query">جست‌وجو با نام برنامه</label>
        {catalogSearch && <input type="hidden" name="q" value={catalogSearch} />}
        {catalogPage > 1 && <input type="hidden" name="page" value={catalogPage} />}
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
              <Link className="text-primary-text underline" href={`${coachWorkspacePath}/programs/${program.id}`}>
                {program.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {programs && (programPage > 1 || hasNextProgramPage) && (
        <nav className="flex flex-wrap gap-4 text-sm" aria-label="صفحه‌بندی برنامه‌های ذخیره‌شده">
          {programPage > 1 && (
            <Link className="text-primary-text underline" href={coachWorkspaceLink(filters, { programPage: programs.length ? programPage - 1 : 1 })} prefetch={false}>
              {programs.length ? "صفحهٔ قبل" : "صفحهٔ اول"}
            </Link>
          )}
          <span>صفحهٔ {number.format(programPage)}</span>
          {hasNextProgramPage && (
            <Link className="text-primary-text underline" href={coachWorkspaceLink(filters, { programPage: programPage + 1 })} prefetch={false}>
              صفحهٔ بعد
            </Link>
          )}
        </nav>
      )}
    </section>
  );
}
