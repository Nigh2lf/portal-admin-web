import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { DetailList, DetailSection } from "@/features/shared/detail";
import { ResendButton } from "@/features/dispatches/resend-button";
import { DeliveryEventBadge, DispatchStatusBadge } from "@/features/dispatches/dispatch-status";
import { DISPATCH_CHANNELS, DISPATCH_STATUS, dispatchOrigin, dispatchKindLabel, type DispatchDetail } from "@/features/dispatches/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Disparo" };

function Block({ text, empty }: { text: string; empty: string }) {
  if (!text) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return <pre className="max-h-96 overflow-auto rounded-lg bg-muted p-3 text-xs leading-relaxed whitespace-pre-wrap break-words">{text}</pre>;
}

export default async function DispatchPage({ params }: PageProps<"/disparos/[id]">) {
  const session = await requirePermission("dispatch");
  const { id } = await params;
  const d = await resource.get<DispatchDetail>("dispatches", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!d) notFound();
  const origin = dispatchOrigin(d);

  return (
    <>
      <PageHeader
        title={dispatchKindLabel(d.kind)}
        description={`${DISPATCH_STATUS[d.status] ?? d.status} · registrado em ${formatDate(d.created_at, true)}`}
        crumbs={[{ label: "Disparos", href: "/disparos" }, { label: "Detalhe" }]}
        actions={hasPermission(session, "dispatch", "create") && d.can_resend && <ResendButton id={d.id} revalidate={origin?.href ? [origin.href] : []} />}
      />
      <div className="flex max-w-4xl flex-col gap-6">
        <DetailSection title="Envio">
          <DetailList
            items={[
              { label: "Status", value: <DispatchStatusBadge status={d.status} /> },
              { label: "Canal", value: DISPATCH_CHANNELS[d.channel] ?? d.channel },
              { label: "Destinatário", value: d.recipient ? <span className="break-all">{d.recipient}</span> : "Sem destinatário" },
              { label: "Nome do destinatário", value: d.recipient_name },
              { label: "Cópia para", value: d.cc.length ? d.cc.join(", ") : null },
              { label: "Responder para", value: d.reply_to },
              { label: "Assunto", value: d.subject, wide: true },
              { label: "Enviado em", value: d.sent_at ? formatDate(d.sent_at, true) : "Ainda não enviado" },
              { label: "Tentativas", value: d.attempts },
              { label: "Último reenvio por", value: d.updated_by_email },
            ]}
          />
        </DetailSection>

        <DetailSection title="Origem">
          <DetailList
            items={[
              {
                label: "Registro",
                value: origin ? (origin.href ? <Link href={origin.href} className="hover:underline">{origin.label}</Link> : origin.label) : "Sem registro de origem",
              },
              { label: "Portal", value: d.portal_name },
              { label: "Anunciante", value: d.advertiser && d.advertiser_name ? <Link href={`/anunciantes/${d.advertiser}`} className="hover:underline">{d.advertiser_name}</Link> : null },
            ]}
          />
        </DetailSection>

        {d.channel === "EMAIL" && (
          <DetailSection title="Entrega" description="Último evento informado pelo provedor de e-mail (webhook).">
            <DetailList
              items={[
                { label: "Evento", value: <DeliveryEventBadge event={d.delivery_event} /> },
                { label: "Data do evento", value: d.delivery_event_at ? formatDate(d.delivery_event_at, true) : null },
                { label: "Motivo", value: d.delivery_detail, wide: true },
                { label: "ID da mensagem no provedor", value: d.provider_message_id ? <span className="font-mono text-xs break-all">{d.provider_message_id}</span> : null, wide: true },
              ]}
            />
          </DetailSection>
        )}

        {d.channel === "CRM" && (
          <DetailSection title="Dados enviados" description="Corpo da chamada ao CRM, sem a chave do cliente.">
            <Block text={d.request_payload} empty="Sem corpo registrado." />
          </DetailSection>
        )}

        <DetailSection title="Resposta" description={d.channel === "CRM" ? "O que o CRM respondeu." : "Erro devolvido pelo provedor, quando o envio falha."}>
          <Block text={d.response} empty={d.status === "PENDING" ? "O envio ainda não foi concluído." : "Sem erro registrado."} />
        </DetailSection>
      </div>
    </>
  );
}
