import { CoachStudentsPage } from "@/components/staff/accounts";

export default async function Page({ searchParams }: PageProps<"/admin/coach/students">) {
  return <CoachStudentsPage searchParams={await searchParams} />;
}
