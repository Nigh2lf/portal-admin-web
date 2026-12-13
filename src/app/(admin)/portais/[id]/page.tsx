import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { mediaUrl } from "@/features/common/media";
import { PortalForm } from "@/features/portals/portal-form";
import type { PortalDetail } from "@/features/portals/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar portal" };

export default async function EditPortalPage({ params }: PageProps<"/portais/[id]">) {
  await requirePermission("portal", "update");
  const { id } = await params;
  const [portal, cities, portals] = await Promise.all([
    resource.get<PortalDetail>("portals", id).catch((e) => {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }),
    resource.lookup("cities").catch(() => []),
    resource.lookup("portals").catch(() => []),
  ]);
  if (!portal) notFound();
  const withAbsoluteUrls: PortalDetail = {
    ...portal,
    logo_url: mediaUrl(portal.logo_url),
    logo_mobile_url: mediaUrl(portal.logo_mobile_url),
    og_image_url: mediaUrl(portal.og_image_url),
    watermark_url: mediaUrl(portal.watermark_url),
  };
  return (
    <>
      <PageHeader title={portal.name} description={portal.domain} crumbs={[{ label: "Portais", href: "/portais" }, { label: "Editar" }]} />
      <PortalForm portal={withAbsoluteUrls} cities={cities} portals={portals.filter((p) => p.key !== portal.id)} />
    </>
  );
}
