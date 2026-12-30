import { readCatalogFilters } from "@features/catalog";

export const coachWorkspacePath = "/admin/coach";
export const programPageSize = 20;
export const maxProgramPage = Math.floor(100_000 / programPageSize) + 1;

type QueryParameter = string | string[];

export type CoachWorkspaceQuery = {
  q?: QueryParameter;
  page?: QueryParameter;
  program?: QueryParameter;
  programPage?: QueryParameter;
};

export function readCoachWorkspaceFilters(query: CoachWorkspaceQuery) {
  const { search: catalogSearch, page: catalogPage } = readCatalogFilters(query);
  const programQuery = typeof query.program === "string" ? query.program.trim().slice(0, 100) : "";
  const programPage = typeof query.programPage === "string" && /^[1-9][0-9]*$/.test(query.programPage)
    ? Math.min(Number(query.programPage), maxProgramPage) : 1;
  return { catalogSearch, catalogPage, programQuery, programPage };
}

export type CoachWorkspaceFilters = ReturnType<typeof readCoachWorkspaceFilters>;

export function coachWorkspaceLink(filters: CoachWorkspaceFilters, change: Partial<Pick<CoachWorkspaceFilters, "catalogPage" | "programPage">>) {
  const { catalogSearch, catalogPage, programQuery, programPage } = { ...filters, ...change };
  return {
    pathname: coachWorkspacePath,
    query: {
      q: catalogSearch || undefined,
      page: catalogPage > 1 ? catalogPage : undefined,
      program: programQuery || undefined,
      programPage: programPage > 1 ? programPage : undefined,
    },
  };
}
