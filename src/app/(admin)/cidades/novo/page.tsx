import { PageHeader } from "@/components/layout/page-header";
import { CityForm } from "@/features/cities/city-form";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Nova cidade" };

export default async function NewCityPage() {
  await requirePermission("city", "create");
  const states = await resource.lookup("states").catch(() => []);
  return (
    <>
      <PageHeader title="Nova cidade" crumbs={[{ label: "Cidades", href: "/cidades" }, { label: "Nova" }]} />
      <CityForm city={null} states={states} />
    </>
  );
}
