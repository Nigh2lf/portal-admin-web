import { PageHeader } from "@/components/layout/page-header";
import { PropertyTypeForm } from "@/features/property-types/property-type-form";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Novo tipo de imóvel" };

export default async function NewPropertyTypePage() {
  await requirePermission("property_type", "create");
  return (
    <>
      <PageHeader title="Novo tipo de imóvel" crumbs={[{ label: "Tipos de imóvel", href: "/tipos-de-imovel" }, { label: "Novo" }]} />
      <PropertyTypeForm type={null} />
    </>
  );
}
