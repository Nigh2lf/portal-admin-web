import { PageHeader } from "@/components/layout/page-header";
import { NeighborhoodForm } from "@/features/neighborhoods/neighborhood-form";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Novo bairro" };

export default async function NewNeighborhoodPage() {
  await requirePermission("neighborhood", "create");
  const states = await resource.lookup("states").catch(() => []);
  return (
    <>
      <PageHeader title="Novo bairro" crumbs={[{ label: "Bairros", href: "/bairros" }, { label: "Novo" }]} />
      <NeighborhoodForm neighborhood={null} states={states} initialState={null} />
    </>
  );
}
