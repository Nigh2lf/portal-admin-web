import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { AdForm } from "@/features/ads/ad-form";
import type { AdDetail } from "@/features/ads/types";
import { mediaUrl } from "@/features/common/media";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar anúncio" };

export default async function EditAdPage({ params }: PageProps<"/anuncios/[id]">) {
  await requirePermission("ad", "update");
  const { id } = await params;
  const [ad, portals, adSpaces] = await Promise.all([
    resource.get<AdDetail>("ads", id).catch((e) => {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }),
    resource.lookup("portals").catch(() => []),
    resource.lookup("ad-placements").catch(() => []),
  ]);
  if (!ad) notFound();
  return (
    <>
      <PageHeader title={ad.name} description={`${ad.portal_name} · ${ad.placement_code} – ${ad.placement_name}`} crumbs={[{ label: "Anúncios", href: "/anuncios" }, { label: "Editar" }]} />
      <AdForm ad={{ ...ad, image_url: mediaUrl(ad.image_url) }} portals={portals} adSpaces={adSpaces} />
    </>
  );
}
