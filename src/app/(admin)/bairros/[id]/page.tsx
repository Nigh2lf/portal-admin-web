import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { NeighborhoodForm } from "@/features/neighborhoods/neighborhood-form";
import type { NeighborhoodDetail } from "@/features/neighborhoods/types";
import type { CityDetail } from "@/features/cities/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar bairro" };

export default async function EditNeighborhoodPage({ params }: PageProps<"/bairros/[id]">) {
  await requirePermission("neighborhood", "update");
  const { id } = await params;
  const [neighborhood, states] = await Promise.all([
    resource.get<NeighborhoodDetail>("neighborhoods", id).catch((e) => {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }),
    resource.lookup("states").catch(() => []),
  ]);
  if (!neighborhood) notFound();
  // O detalhe do bairro traz só `state_code`; buscamos a cidade para obter o UUID do estado.
  const city = await resource.get<CityDetail>("cities", neighborhood.city).catch(() => null);
  return (
    <>
      <PageHeader title={neighborhood.name} description={`${neighborhood.city_name}/${neighborhood.state_code}`} crumbs={[{ label: "Bairros", href: "/bairros" }, { label: "Editar" }]} />
      <NeighborhoodForm neighborhood={neighborhood} states={states} initialState={city?.state ?? null} />
    </>
  );
}
