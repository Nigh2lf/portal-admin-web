import { PageHeader } from "@/components/layout/page-header";
import { AdForm } from "@/features/ads/ad-form";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Novo anúncio" };

export default async function NewAdPage() {
  await requirePermission("ad", "create");
  const [portals, adSpaces] = await Promise.all([resource.lookup("portals").catch(() => []), resource.lookup("ad-placements").catch(() => [])]);
  return (
    <>
      <PageHeader title="Novo anúncio" crumbs={[{ label: "Anúncios", href: "/anuncios" }, { label: "Novo" }]} />
      <AdForm ad={null} portals={portals} adSpaces={adSpaces} />
    </>
  );
}
