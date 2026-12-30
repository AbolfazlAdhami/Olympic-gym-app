import { SavedProgramPage } from "@features/staff/programs";

export default async function Page({ params }: PageProps<"/admin/coach/programs/[id]">) {
  const { id } = await params;
  return <SavedProgramPage id={id} />;
}
