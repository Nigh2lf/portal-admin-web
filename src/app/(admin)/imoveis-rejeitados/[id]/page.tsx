import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { RejectedPropertyForm } from "@/features/rejected-properties/rejected-property-form";
import type { RejectedPropertyDetail } from "@/features/rejected-properties/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar rejeição" };

export default async function EditRejectedPropertyPage({ params }: PageProps<"/imoveis-rejeitados/[id]">) {
  await requirePermission("rejected_property", "update");
  const { id } = await params;
  const record = await resource.get<RejectedPropertyDetail>("rejected-properties", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!record) notFound();
  return (
    <>
      <PageHeader
        title={record.property_reference_code}
        description={record.advertiser_name}
        crumbs={[{ label: "Imóveis rejeitados", href: "/imoveis-rejeitados" }, { label: "Editar" }]}
      />
      <RejectedPropertyForm record={record} />
    </>
  );
}
