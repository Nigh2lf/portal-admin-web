import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { DeleteButton } from "@/features/shared/delete-button";
import { DetailList, DetailSection, LongText } from "@/features/shared/detail";
import { RecordDispatches } from "@/features/dispatches/record-dispatches";
import { DeletedNotice, originItems } from "@/features/leads/lead-audit";
import type { AdvertiserLeadDetail } from "@/features/leads/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate, formatPhone } from "@/lib/utils/format";

export const metadata = { title: "Lead de anunciante" };

export default async function AdvertiserLeadPage({ params }: PageProps<"/leads-anunciantes/[id]">) {
  const session = await requirePermission("advertiser_lead");
  const { id } = await params;
  const l = await resource.get<AdvertiserLeadDetail>("advertiser-leads", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!l) notFound();

  return (
    <>
      <PageHeader
        title={l.name}
        description={`Recebido em ${formatDate(l.created_at, true)} pelo portal ${l.portal_name}`}
        crumbs={[{ label: "Leads de anunciantes", href: "/leads-anunciantes" }, { label: "Detalhe" }]}
        actions={!l.deleted_at && hasPermission(session, "advertiser_lead", "delete") && <DeleteButton resource="advertiser-leads" id={l.id} label={`o lead de ${l.name}`} backHref="/leads-anunciantes" />}
      />
      <div className="flex max-w-4xl flex-col gap-6">
        <DeletedNotice lead={l} />
        <DetailSection title="Mensagem">
          <LongText text={l.message} empty="O interessado não deixou mensagem." />
        </DetailSection>

        <DetailSection title="Contato">
          <DetailList
            items={[
              { label: "Nome", value: l.name },
              { label: "Empresa", value: l.company },
              { label: "E-mail", value: <a href={`mailto:${l.email}`} className="hover:underline">{l.email}</a> },
              { label: "Telefone", value: formatPhone(l.phone) },
              { label: "Portal", value: l.portal_name },
            ]}
          />
        </DetailSection>

        <DetailSection title="Dados técnicos">
          <DetailList
            items={[
              ...originItems(l),
              { label: "ID legado", value: l.legacy_id },
              { label: "Atualizado em", value: formatDate(l.updated_at, true) },
            ]}
          />
        </DetailSection>

        <RecordDispatches type="advertiser_lead" id={l.id} route={`/leads-anunciantes/${l.id}`} />
      </div>
    </>
  );
}
