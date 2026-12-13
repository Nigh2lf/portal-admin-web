import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { PropertyTypeForm } from "@/features/property-types/property-type-form";
import type { PropertyTypeDetail } from "@/features/property-types/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar tipo de imóvel" };

export default async function EditPropertyTypePage({ params }: PageProps<"/tipos-de-imovel/[id]">) {
  await requirePermission("property_type", "update");
  const { id } = await params;
  const type = await resource.get<PropertyTypeDetail>("property-types", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!type) notFound();
  return (
    <>
      <PageHeader title={type.name} description={type.slug} crumbs={[{ label: "Tipos de imóvel", href: "/tipos-de-imovel" }, { label: "Editar" }]} />
      <PropertyTypeForm type={type} />
    </>
  );
}
