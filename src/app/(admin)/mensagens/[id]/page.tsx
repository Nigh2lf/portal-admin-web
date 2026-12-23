import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { DeleteButton } from "@/features/shared/delete-button";
import { DetailList, DetailSection, LongText } from "@/features/shared/detail";
import { RecordDispatches } from "@/features/dispatches/record-dispatches";
import { DeletedNotice, originItems } from "@/features/leads/lead-audit";
import { channelLabel, type InquiryDetail } from "@/features/leads/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate, formatPhone } from "@/lib/utils/format";

export const metadata = { title: "Mensagem de imóvel" };

export default async function InquiryPage({ params }: PageProps<"/mensagens/[id]">) {
  const session = await requirePermission("property_inquiry");
  const { id } = await params;
  const m = await resource.get<InquiryDetail>("property-inquiries", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!m) notFound();

  return (
    <>
      <PageHeader
        title={m.name}
        description={`Recebida em ${formatDate(m.created_at, true)} pelo portal ${m.portal_name}`}
        crumbs={[{ label: "Mensagens de imóveis", href: "/mensagens" }, { label: "Detalhe" }]}
        actions={!m.deleted_at && hasPermission(session, "property_inquiry", "delete") && <DeleteButton resource="property-inquiries" id={m.id} label={`a mensagem de ${m.name}`} backHref="/mensagens" />}
      />
      <div className="flex max-w-4xl flex-col gap-6">
        <DeletedNotice lead={m} />
        <DetailSection title="Mensagem">
          <LongText text={m.message} />
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">Prefere contato por:</span>
            {m.contact_preferences.length === 0 && <span className="text-xs text-muted-foreground">não informado</span>}
            {m.contact_preferences.map((c) => (
              <Badge key={c} variant="secondary">{channelLabel(c)}</Badge>
            ))}
          </div>
        </DetailSection>

        <DetailSection title="Contato">
          <DetailList
            items={[
              { label: "Nome", value: m.name },
              { label: "E-mail", value: <a href={`mailto:${m.email}`} className="hover:underline">{m.email}</a> },
              { label: "Telefone", value: formatPhone(m.phone) },
            ]}
          />
        </DetailSection>

        <DetailSection title="Imóvel e anunciante">
          <DetailList
            items={[
              {
                label: "Imóvel",
                value: m.property ? (
                  <Link href={`/imoveis/${m.property}`} className="hover:underline">{m.property_title || m.property_reference_code || m.property}</Link>
                ) : (
                  m.property_title || null
                ),
              },
              { label: "Referência", value: m.property_reference_code ? <span className="font-mono">{m.property_reference_code}</span> : null },
              { label: "Anunciante", value: m.advertiser_name },
              { label: "Portal", value: m.portal_name },
              { label: "Encaminhada ao CRM em", value: formatDate(m.forwarded_to_crm_at, true) },
            ]}
          />
        </DetailSection>

        <DetailSection title="Dados técnicos">
          <DetailList
            items={[
              ...originItems(m),
              { label: "ID legado", value: m.legacy_id },
              { label: "Atualizada em", value: formatDate(m.updated_at, true) },
            ]}
          />
        </DetailSection>

        <RecordDispatches type="property_inquiry" id={m.id} route={`/mensagens/${m.id}`} />
      </div>
    </>
  );
}
