import assert from "node:assert/strict";
import { test } from "node:test";
import { coachWorkspaceLink, readCoachWorkspaceFilters } from "../app/admin/coach/workspace-filters";

test("exercise and saved-program pagination preserve each other's search and page", () => {
  const filters = readCoachWorkspaceFilters({ q: " 0001 ", page: "3", program: " توان ", programPage: "2" });
  assert.deepEqual(coachWorkspaceLink(filters, { programPage: 1 }), {
    pathname: "/admin/coach",
    query: { q: "0001", page: 3, program: "توان", programPage: undefined },
  });
  assert.deepEqual(coachWorkspaceLink(filters, { catalogPage: 4 }).query, {
    q: "0001", page: 4, program: "توان", programPage: 2,
  });
});
