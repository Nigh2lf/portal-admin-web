import Link from "next/link";
import { notFound } from "next/navigation";
import { Images } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { PropertyForm } from "@/features/properties/property-form";
import { PropertyViews } from "@/features/properties/property-views";
import type { PropertyDetail } from "@/features/properties/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import type { LookupOption } from "@/lib/api/types";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar imóvel" };

export default async function EditPropertyPage({ params }: PageProps<"/imoveis/[id]">) {
  await requirePermission("property", "update");
  const { id } = await params;
  const [property, forProperty, forCondo] = await Promise.all([
    resource.get<PropertyDetail>("properties", id).catch((e) => {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }),
    resource.lookup("features", { scope: "PROPERTY" }).catch(() => [] as LookupOption[]),
    resource.lookup("features", { scope: "CONDOMINIUM" }).catch(() => [] as LookupOption[]),
  ]);
  if (!property) notFound();
  return (
    <>
      <PageHeader
        title={property.title || property.reference_code}
        description={`Ref. ${property.reference_code} · ${property.advertiser_name} · ${property.city_name}/${property.state_code}`}
        crumbs={[{ label: "Imóveis", href: "/imoveis" }, { label: "Editar" }]}
        actions={
          <Button asChild variant="outline">
            <Link href={`/imoveis/${property.id}/fotos`}><Images data-icon="inline-start" /> Fotos ({property.photos.length})</Link>
          </Button>
        }
      />
      {property.views && <PropertyViews stats={property.views} />}
      <PropertyForm property={property} propertyFeatures={forProperty} condoFeatures={forCondo} />
    </>
  );
}
