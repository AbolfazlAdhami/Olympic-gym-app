import { CoachApplicationsPage } from "@features/staff/accounts";

export default async function Page({ searchParams }: PageProps<"/admin/coach-applications">) {
  return <CoachApplicationsPage searchParams={await searchParams} />;
}
