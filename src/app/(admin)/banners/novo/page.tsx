import { PageHeader } from "@/components/layout/page-header";
import { BannerForm } from "@/features/banners/banner-form";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Novo banner" };

export default async function NewBannerPage() {
  await requirePermission("banner", "create");
  const portals = await resource.lookup("portals").catch(() => []);
  return (
    <>
      <PageHeader title="Novo banner" crumbs={[{ label: "Banners do hero", href: "/banners" }, { label: "Novo" }]} />
      <BannerForm banner={null} portals={portals} />
    </>
  );
}
