import Link from "next/link";
import { notFound } from "next/navigation";
import { Home } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { AdvertiserForm } from "@/features/advertisers/advertiser-form";
import { TYPE_LABEL, type AdvertiserDetail } from "@/features/advertisers/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import type { LookupOption } from "@/lib/api/types";
import { hasPermission, requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar anunciante" };

export default async function EditAdvertiserPage({ params }: PageProps<"/anunciantes/[id]">) {
  const session = await requirePermission("advertiser", "update");
  const { id } = await params;
  const [advertiser, cities] = await Promise.all([
    resource.get<AdvertiserDetail>("advertisers", id).catch((e) => {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }),
    resource.lookup("cities").catch(() => [] as LookupOption[]),
  ]);
  if (!advertiser) notFound();
  return (
    <>
      <PageHeader
        title={advertiser.name}
        description={`${TYPE_LABEL[advertiser.type]} · ${advertiser.portal_name} · ${advertiser.plan_name} · ${advertiser.properties_count} imóvel(is)`}
        crumbs={[{ label: "Anunciantes", href: "/anunciantes" }, { label: "Editar" }]}
        actions={
          hasPermission(session, "property") && (
            <Button asChild variant="outline">
              <Link href={`/imoveis?advertiser=${advertiser.id}`}><Home data-icon="inline-start" /> Ver imóveis</Link>
            </Button>
          )
        }
      />
      <AdvertiserForm advertiser={advertiser} cities={cities} />
    </>
  );
}
