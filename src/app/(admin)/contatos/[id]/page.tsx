import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { DeleteButton } from "@/features/shared/delete-button";
import { DetailList, DetailSection, LongText } from "@/features/shared/detail";
import { RecordDispatches } from "@/features/dispatches/record-dispatches";
import { DeletedNotice, originItems } from "@/features/leads/lead-audit";
import type { ContactMessageDetail } from "@/features/leads/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate, formatPhone } from "@/lib/utils/format";

export const metadata = { title: "Contato do site" };

export default async function ContactMessagePage({ params }: PageProps<"/contatos/[id]">) {
  const session = await requirePermission("contact_message");
  const { id } = await params;
  const c = await resource.get<ContactMessageDetail>("contact-messages", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!c) notFound();

  return (
    <>
      <PageHeader
        title={c.name}
        description={`Recebido em ${formatDate(c.created_at, true)} pelo portal ${c.portal_name}`}
        crumbs={[{ label: "Contatos do site", href: "/contatos" }, { label: "Detalhe" }]}
        actions={!c.deleted_at && hasPermission(session, "contact_message", "delete") && <DeleteButton resource="contact-messages" id={c.id} label={`o contato de ${c.name}`} backHref="/contatos" />}
      />
      <div className="flex max-w-4xl flex-col gap-6">
        <DeletedNotice lead={c} />
        <DetailSection title={c.subject || "Mensagem"} description={c.subject ? "Assunto informado pelo visitante." : undefined}>
          <LongText text={c.message} />
        </DetailSection>

        <DetailSection title="Contato">
          <DetailList
            items={[
              { label: "Nome", value: c.name },
              { label: "E-mail", value: <a href={`mailto:${c.email}`} className="hover:underline">{c.email}</a> },
              { label: "Telefone", value: formatPhone(c.phone) },
              { label: "Assunto", value: c.subject },
              { label: "Portal", value: c.portal_name },
            ]}
          />
        </DetailSection>

        <DetailSection title="Dados técnicos">
          <DetailList
            items={[
              ...originItems(c),
              { label: "ID legado", value: c.legacy_id },
              { label: "Atualizado em", value: formatDate(c.updated_at, true) },
            ]}
          />
        </DetailSection>

        <RecordDispatches type="contact_message" id={c.id} route={`/contatos/${c.id}`} />
      </div>
    </>
  );
}
