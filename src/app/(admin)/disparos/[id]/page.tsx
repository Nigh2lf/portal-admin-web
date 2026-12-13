import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { ListaDetalhe, SecaoDetalhe } from "@/features/compartilhado/detalhe";
import { BotaoReenviar } from "@/features/disparos/botao-reenviar";
import { EventoEntregaBadge, StatusDisparoBadge } from "@/features/disparos/status-disparo";
import { CANAIS_DISPARO, STATUS_DISPARO, origemDoDisparo, rotuloTipoDisparo, type DisparoDetalhe } from "@/features/disparos/types";
import { ApiError } from "@/lib/api/client";
import { recurso } from "@/lib/api/resources";
import { pode, requirePermissao } from "@/lib/auth/session";
import { formatarData } from "@/lib/utils/format";

export const metadata = { title: "Disparo" };

function Bloco({ texto, vazio }: { texto: string; vazio: string }) {
  if (!texto) return <p className="text-sm text-muted-foreground">{vazio}</p>;
  return <pre className="max-h-96 overflow-auto rounded-lg bg-muted p-3 text-xs leading-relaxed whitespace-pre-wrap break-words">{texto}</pre>;
}

export default async function DisparoPage({ params }: PageProps<"/disparos/[id]">) {
  const sessao = await requirePermissao("dispatch");
  const { id } = await params;
  const d = await recurso.obter<DisparoDetalhe>("dispatches", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!d) notFound();
  const origem = origemDoDisparo(d);

  return (
    <>
      <PageHeader
        titulo={rotuloTipoDisparo(d.kind)}
        descricao={`${STATUS_DISPARO[d.status] ?? d.status} · registrado em ${formatarData(d.created_at, true)}`}
        crumbs={[{ label: "Disparos", href: "/disparos" }, { label: "Detalhe" }]}
        acoes={pode(sessao, "dispatch", "create") && d.can_resend && <BotaoReenviar id={d.id} revalidar={origem?.href ? [origem.href] : []} />}
      />
      <div className="flex max-w-4xl flex-col gap-6">
        <SecaoDetalhe titulo="Envio">
          <ListaDetalhe
            itens={[
              { rotulo: "Status", valor: <StatusDisparoBadge status={d.status} /> },
              { rotulo: "Canal", valor: CANAIS_DISPARO[d.channel] ?? d.channel },
              { rotulo: "Destinatário", valor: d.recipient ? <span className="break-all">{d.recipient}</span> : "Sem destinatário" },
              { rotulo: "Nome do destinatário", valor: d.recipient_name },
              { rotulo: "Cópia para", valor: d.cc.length ? d.cc.join(", ") : null },
              { rotulo: "Responder para", valor: d.reply_to },
              { rotulo: "Assunto", valor: d.subject, largo: true },
              { rotulo: "Enviado em", valor: d.sent_at ? formatarData(d.sent_at, true) : "Ainda não enviado" },
              { rotulo: "Tentativas", valor: d.attempts },
              { rotulo: "Último reenvio por", valor: d.updated_by_email },
            ]}
          />
        </SecaoDetalhe>

        <SecaoDetalhe titulo="Origem">
          <ListaDetalhe
            itens={[
              {
                rotulo: "Registro",
                valor: origem ? (origem.href ? <Link href={origem.href} className="hover:underline">{origem.rotulo}</Link> : origem.rotulo) : "Sem registro de origem",
              },
              { rotulo: "Portal", valor: d.portal_name },
              { rotulo: "Anunciante", valor: d.advertiser && d.advertiser_name ? <Link href={`/anunciantes/${d.advertiser}`} className="hover:underline">{d.advertiser_name}</Link> : null },
            ]}
          />
        </SecaoDetalhe>

        {d.channel === "EMAIL" && (
          <SecaoDetalhe titulo="Entrega" descricao="Último evento informado pelo provedor de e-mail (webhook).">
            <ListaDetalhe
              itens={[
                { rotulo: "Evento", valor: <EventoEntregaBadge evento={d.delivery_event} /> },
                { rotulo: "Data do evento", valor: d.delivery_event_at ? formatarData(d.delivery_event_at, true) : null },
                { rotulo: "Motivo", valor: d.delivery_detail, largo: true },
                { rotulo: "ID da mensagem no provedor", valor: d.provider_message_id ? <span className="font-mono text-xs break-all">{d.provider_message_id}</span> : null, largo: true },
              ]}
            />
          </SecaoDetalhe>
        )}

        {d.channel === "CRM" && (
          <SecaoDetalhe titulo="Dados enviados" descricao="Corpo da chamada ao CRM, sem a chave do cliente.">
            <Bloco texto={d.request_payload} vazio="Sem corpo registrado." />
          </SecaoDetalhe>
        )}

        <SecaoDetalhe titulo="Resposta" descricao={d.channel === "CRM" ? "O que o CRM respondeu." : "Erro devolvido pelo provedor, quando o envio falha."}>
          <Bloco texto={d.response} vazio={d.status === "PENDING" ? "O envio ainda não foi concluído." : "Sem erro registrado."} />
        </SecaoDetalhe>
      </div>
    </>
  );
}
