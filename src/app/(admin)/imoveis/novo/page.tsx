import { PageHeader } from "@/components/layout/page-header";
import { PropertyForm } from "@/features/properties/property-form";
import { resource } from "@/lib/api/resources";
import type { LookupOption } from "@/lib/api/types";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Novo imóvel" };

export default async function NewPropertyPage() {
  await requirePermission("property", "create");
  const [forProperty, forCondo] = await Promise.all([
    resource.lookup("features", { scope: "PROPERTY" }).catch(() => [] as LookupOption[]),
    resource.lookup("features", { scope: "CONDOMINIUM" }).catch(() => [] as LookupOption[]),
  ]);
  return (
    <>
      <PageHeader title="Novo imóvel" crumbs={[{ label: "Imóveis", href: "/imoveis" }, { label: "Novo" }]} />
      <PropertyForm property={null} propertyFeatures={forProperty} condoFeatures={forCondo} />
    </>
  );
}
