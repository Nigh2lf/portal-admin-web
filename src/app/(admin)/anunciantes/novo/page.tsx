import { AdvertiserForm } from "@/features/advertisers/advertiser-form";
import { PageHeader } from "@/components/layout/page-header";
import { resource } from "@/lib/api/resources";
import type { LookupOption } from "@/lib/api/types";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Novo anunciante" };

export default async function NewAdvertiserPage() {
  await requirePermission("advertiser", "create");
  const cities = await resource.lookup("cities").catch(() => [] as LookupOption[]);
  return (
    <>
      <PageHeader title="Novo anunciante" crumbs={[{ label: "Anunciantes", href: "/anunciantes" }, { label: "Novo" }]} />
      <AdvertiserForm advertiser={null} cities={cities} />
    </>
  );
}
