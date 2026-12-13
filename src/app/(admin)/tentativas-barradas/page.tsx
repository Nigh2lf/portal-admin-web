import Link from "next/link";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { FiltroPeriodo } from "@/features/compartilhado/filtro-periodo";
import { FILTROS_PERIODO, filtroPortal } from "@/features/compartilhado/filtros";
import { FORMULARIOS, MOTIVOS_BARRADO, type TentativaBarradaLista } from "@/features/leads/types";
import { paramsDeBusca, recurso } from "@/lib/api/resources";
import { requirePermissao } from "@/lib/auth/session";
import { formatarData } from "@/lib/utils/format";

export const metadata = { title: "Tentativas barradas" };

const opcoes = (mapa: Record<string, string>) => Object.entries(mapa).map(([value, label]) => ({ value, label }));

export default async function TentativasBarradasPage({ searchParams }: PageProps<"/tentativas-barradas">) {
  await requirePermissao("rejected_submission");
  const params = paramsDeBusca(await searchParams, ["reason", "form", "portal", ...FILTROS_PERIODO], { ordering: "-created_at" });
  const [pagina, fPortal] = await Promise.all([recurso.listar<TentativaBarradaLista>("rejected-submissions", params), filtroPortal()]);

  return (
    <>
      <PageHeader
        titulo="Tentativas barradas"
        descricao="Envios dos formulários públicos que não viraram lead: remetente bloqueado ou reCAPTCHA reprovado."
        crumbs={[{ label: "Tentativas barradas" }]}
      />
      <Toolbar
        placeholder="Buscar por nome, e-mail, telefone ou IP…"
        filtros={[
          { nome: "reason", rotulo: "Motivo", opcoes: opcoes(MOTIVOS_BARRADO) },
          { nome: "form", rotulo: "Formulário", opcoes: opcoes(FORMULARIOS) },
          fPortal,
        ]}
      >
        <FiltroPeriodo />
      </Toolbar>
      <DataTable
        linhas={pagina.results}
        ordenacaoAtual={params.ordering as string}
        colunas={[
          { chave: "created_at", titulo: "Quando", ordenavel: "created_at", render: (t) => <Link href={`/tentativas-barradas/${t.id}`} className="font-medium hover:underline">{formatarData(t.created_at, true)}</Link> },
          { chave: "reason", titulo: "Motivo", ordenavel: "reason", render: (t) => <Badge variant="outline">{MOTIVOS_BARRADO[t.reason] ?? t.reason}</Badge> },
          { chave: "form", titulo: "Formulário", ordenavel: "form", render: (t) => FORMULARIOS[t.form] ?? t.form },
          {
            chave: "email",
            titulo: "Remetente",
            ordenavel: "email",
            render: (t) => (
              <div className="flex flex-col text-sm">
                <span>{t.name || "—"}</span>
                <span className="text-muted-foreground">{t.email}</span>
              </div>
            ),
          },
          { chave: "ip_address", titulo: "IP", render: (t) => <span className="font-mono text-xs">{t.ip_address ?? "—"}</span> },
          { chave: "recaptcha_score", titulo: "Score", render: (t) => (t.recaptcha_score === null ? "—" : t.recaptcha_score.toLocaleString("pt-BR", { maximumFractionDigits: 2 })) },
          { chave: "portal_name", titulo: "Portal", render: (t) => t.portal_name ?? "—" },
        ]}
        vazio={{ titulo: "Nenhuma tentativa barrada", descricao: "Aqui aparecem os envios recusados pelo antispam ou pelo reCAPTCHA." }}
      />
      <PaginationBar pagina={pagina} />
    </>
  );
}
