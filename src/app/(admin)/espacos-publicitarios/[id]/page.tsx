import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { AdSpaceForm } from "@/features/ad-spaces/ad-space-form";
import type { AdSpaceDetail } from "@/features/ad-spaces/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar espaço publicitário" };

export default async function EditAdSpacePage({ params }: PageProps<"/espacos-publicitarios/[id]">) {
  await requirePermission("ad_placement", "update");
  const { id } = await params;
  const adSpace = await resource.get<AdSpaceDetail>("ad-placements", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!adSpace) notFound();
  return (
    <>
      <PageHeader title={`${adSpace.code} – ${adSpace.name}`} crumbs={[{ label: "Espaços publicitários", href: "/espacos-publicitarios" }, { label: "Editar" }]} />
      <AdSpaceForm adSpace={adSpace} />
    </>
  );
}
