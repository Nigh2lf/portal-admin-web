import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { BannerForm } from "@/features/banners/banner-form";
import type { BannerDetail } from "@/features/banners/types";
import { mediaUrl } from "@/features/common/media";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar banner" };

export default async function EditBannerPage({ params }: PageProps<"/banners/[id]">) {
  await requirePermission("banner", "update");
  const { id } = await params;
  const [banner, portals] = await Promise.all([
    resource.get<BannerDetail>("banners", id).catch((e) => {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }),
    resource.lookup("portals").catch(() => []),
  ]);
  if (!banner) notFound();
  return (
    <>
      <PageHeader title="Editar banner" description={banner.portal_name ?? "Todos os portais"} crumbs={[{ label: "Banners do hero", href: "/banners" }, { label: "Editar" }]} />
      <BannerForm banner={{ ...banner, home_image_url: mediaUrl(banner.home_image_url), inner_image_url: mediaUrl(banner.inner_image_url) }} portals={portals} />
    </>
  );
}
