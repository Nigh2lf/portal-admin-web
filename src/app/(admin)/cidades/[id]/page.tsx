import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { CityForm } from "@/features/cities/city-form";
import type { CityDetail } from "@/features/cities/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar cidade" };

export default async function EditCityPage({ params }: PageProps<"/cidades/[id]">) {
  await requirePermission("city", "update");
  const { id } = await params;
  const [city, states] = await Promise.all([
    resource.get<CityDetail>("cities", id).catch((e) => {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }),
    resource.lookup("states").catch(() => []),
  ]);
  if (!city) notFound();
  return (
    <>
      <PageHeader title={city.name} description={`${city.state_name} (${city.state_code})`} crumbs={[{ label: "Cidades", href: "/cidades" }, { label: "Editar" }]} />
      <CityForm city={city} states={states} />
    </>
  );
}
