import { AdminUsersPage } from "@/components/staff/accounts";

export default async function Page({ searchParams }: PageProps<"/admin/users">) {
  return <AdminUsersPage searchParams={await searchParams} />;
}
