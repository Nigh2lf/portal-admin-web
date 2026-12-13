import Link from "next/link";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { FiltroPeriodo } from "@/features/compartilhado/filtro-periodo";
import { FILTROS_PERIODO, filtroAnunciante, filtroPortal } from "@/features/compartilhado/filtros";
import { rotuloCanal, type CliqueContato } from "@/features/leads/types";
import { paramsDeBusca, recurso } from "@/lib/api/resources";
import { requirePermissao } from "@/lib/auth/session";
import { formatarData } from "@/lib/utils/format";

export const metadata = { title: "Cliques de contato" };

export default async function CliquesContatoPage({ searchParams }: PageProps<"/cliques-contato">) {
  await requirePermissao("property_contact_click");
  const params = paramsDeBusca(await searchParams, ["channel", "advertiser", "portal", ...FILTROS_PERIODO], { ordering: "-created_at" });
  const [pagina, fAnunciante, fPortal] = await Promise.all([
    recurso.listar<CliqueContato>("property-contact-clicks", params),
    filtroAnunciante(),
    filtroPortal(),
  ]);

  return (
    <>
      <PageHeader
        titulo="Cliques de contato"
        descricao='Cada clique em "ver telefone" ou no WhatsApp de um anúncio. Contam como lead na estatística do anunciante.'
        crumbs={[{ label: "Cliques de contato" }]}
      />
      <Toolbar
        placeholder="Buscar por referência do imóvel ou IP…"
        filtros={[
          { nome: "channel", rotulo: "Canal", opcoes: [{ value: "PHONE", label: "Telefone" }, { value: "WHATSAPP", label: "WhatsApp" }] },
          fAnunciante,
          fPortal,
        ]}
      >
        <FiltroPeriodo />
      </Toolbar>
      <DataTable
        linhas={pagina.results}
        ordenacaoAtual={params.ordering as string}
        colunas={[
          { chave: "created_at", titulo: "Quando", ordenavel: "created_at", render: (c) => formatarData(c.created_at, true) },
          { chave: "channel", titulo: "Canal", ordenavel: "channel", render: (c) => <Badge variant="outline">{rotuloCanal(c.channel)}</Badge> },
          {
            chave: "property_reference_code",
            titulo: "Imóvel",
            render: (c) =>
              c.property ? (
                <Link href={`/imoveis/${c.property}`} className="font-mono text-xs hover:underline">{c.property_reference_code || c.property}</Link>
              ) : (
                <span className="font-mono text-xs">{c.property_reference_code || "Página do anunciante"}</span>
              ),
          },
          { chave: "advertiser_name", titulo: "Anunciante" },
          { chave: "portal_name", titulo: "Portal" },
          { chave: "ip_address", titulo: "IP", render: (c) => <span className="font-mono text-xs">{c.ip_address ?? "—"}</span> },
          { chave: "is_mobile", titulo: "Dispositivo", render: (c) => (c.is_mobile ? "Celular" : "Computador") },
        ]}
        vazio={{ titulo: "Nenhum clique registrado", descricao: "Os cliques são gravados pelo site quando o visitante pede o telefone ou abre o WhatsApp." }}
      />
      <PaginationBar pagina={pagina} />
    </>
  );
}
