import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { PhotosManager } from "@/features/properties/photos-manager";
import type { PropertyDetail } from "@/features/properties/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Fotos do imóvel" };

export default async function PropertyPhotosPage({ params }: PageProps<"/imoveis/[id]/fotos">) {
  const session = await requirePermission("property", "update");
  const { id } = await params;
  const property = await resource.get<PropertyDetail>("properties", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!property) notFound();
  return (
    <>
      <PageHeader
        title={`Fotos · ${property.reference_code}`}
        description={property.title}
        crumbs={[{ label: "Imóveis", href: "/imoveis" }, { label: property.reference_code, href: `/imoveis/${property.id}` }, { label: "Fotos" }]}
        actions={
          <Button asChild variant="outline">
            <Link href={`/imoveis/${property.id}`}><Pencil data-icon="inline-start" /> Editar imóvel</Link>
          </Button>
        }
      />
      <PhotosManager
        propertyId={property.id}
        initialPhotos={property.photos}
        canSend={hasPermission(session, "property", "create")}
        canDelete={hasPermission(session, "property", "delete")}
      />
    </>
  );
}
