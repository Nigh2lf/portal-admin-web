import Link from "next/link";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { FiltroPeriodo } from "@/features/compartilhado/filtro-periodo";
import { FILTROS_PERIODO, filtroAnunciante, filtroPortal } from "@/features/compartilhado/filtros";
import { BotaoReenviar } from "@/features/disparos/botao-reenviar";
import { EventoEntregaBadge, StatusDisparoBadge } from "@/features/disparos/status-disparo";
import { CANAIS_DISPARO, STATUS_DISPARO, TIPOS_DISPARO, origemDoDisparo, rotuloTipoDisparo, type DisparoLista } from "@/features/disparos/types";
import { paramsDeBusca, recurso } from "@/lib/api/resources";
import { pode, requirePermissao } from "@/lib/auth/session";
import { formatarData } from "@/lib/utils/format";

export const metadata = { title: "Disparos" };

const opcoes = (mapa: Record<string, string>) => Object.entries(mapa).map(([value, label]) => ({ value, label }));

export default async function DisparosPage({ searchParams }: PageProps<"/disparos">) {
  const sessao = await requirePermissao("dispatch");
  const params = paramsDeBusca(await searchParams, ["status", "channel", "kind", "portal", "advertiser", ...FILTROS_PERIODO], { ordering: "-created_at" });
  const [pagina, fPortal, fAnunciante] = await Promise.all([
    recurso.listar<DisparoLista>("dispatches", params),
    filtroPortal(),
    filtroAnunciante(),
  ]);
  const podeReenviar = pode(sessao, "dispatch", "create");

  return (
    <>
      <PageHeader
        titulo="Disparos"
        descricao="Cada e-mail e cada chamada de CRM feitos pelo sistema, com destinatário e resultado. Pendente antigo é envio que se perdeu: reenvie."
        crumbs={[{ label: "Disparos" }]}
      />
      <Toolbar
        placeholder="Buscar por destinatário ou assunto…"
        filtros={[
          { nome: "status", rotulo: "Status", opcoes: opcoes(STATUS_DISPARO) },
          { nome: "channel", rotulo: "Canal", opcoes: opcoes(CANAIS_DISPARO) },
          { nome: "kind", rotulo: "Tipo", opcoes: opcoes(TIPOS_DISPARO) },
          fPortal,
          fAnunciante,
        ]}
      >
        <FiltroPeriodo />
      </Toolbar>
      <DataTable
        linhas={pagina.results}
        ordenacaoAtual={params.ordering as string}
        colunas={[
          { chave: "created_at", titulo: "Registrado em", ordenavel: "created_at", render: (d) => formatarData(d.created_at, true) },
          {
            chave: "kind",
            titulo: "Envio",
            ordenavel: "kind",
            render: (d) => {
              const origem = origemDoDisparo(d);
              return (
                <div className="flex flex-col">
                  <Link href={`/disparos/${d.id}`} className="font-medium hover:underline">{rotuloTipoDisparo(d.kind)}</Link>
                  {origem &&
                    (origem.href ? (
                      <Link href={origem.href} className="text-xs text-muted-foreground hover:underline">{origem.rotulo}</Link>
                    ) : (
                      <span className="text-xs text-muted-foreground">{origem.rotulo}</span>
                    ))}
                </div>
              );
            },
          },
          {
            chave: "recipient",
            titulo: "Destinatário",
            ordenavel: "recipient",
            render: (d) => (
              <div className="flex flex-col text-sm">
                <span className="break-all">{d.recipient || "Sem destinatário"}</span>
                {d.recipient_name && <span className="text-muted-foreground">{d.recipient_name}</span>}
              </div>
            ),
          },
          {
            chave: "status",
            titulo: "Status",
            ordenavel: "status",
            render: (d) => (
              <div className="flex flex-col items-start gap-1">
                <StatusDisparoBadge status={d.status} />
                {d.attempts > 1 && <span className="text-xs text-muted-foreground">{d.attempts} tentativas</span>}
              </div>
            ),
          },
          { chave: "delivery_event", titulo: "Entrega", render: (d) => <EventoEntregaBadge evento={d.delivery_event} /> },
          { chave: "portal_name", titulo: "Portal", render: (d) => d.portal_name ?? "—" },
        ]}
        acoes={(d) => (podeReenviar && d.can_resend && d.status !== "SENT" ? <BotaoReenviar id={d.id} compacto /> : null)}
        vazio={{ titulo: "Nenhum disparo encontrado", descricao: "Os disparos são gravados automaticamente a cada e-mail ou chamada de CRM." }}
      />
      <PaginationBar pagina={pagina} />
    </>
  );
}
