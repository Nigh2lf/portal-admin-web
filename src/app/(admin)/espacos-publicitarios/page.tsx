import Link from "next/link";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { StatusBadge } from "@/components/data/status-badge";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { STATUS_FILTER } from "@/features/common/helpers";
import { PAGE_LABEL, TYPE_LABEL, TYPES, type AdSpaceListItem } from "@/features/ad-spaces/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatCurrency } from "@/lib/utils/format";

export const metadata = { title: "Espaços publicitários" };

export default async function AdSpacesPage({ searchParams }: PageProps<"/espacos-publicitarios">) {
  const session = await requirePermission("ad_placement");
  // Na API, o filtro `page` (HOME/SEARCH/PROPERTY) colide com o `page` da paginação e `?page=1`
  // devolve 400. Enquanto o backend não renomear o filtro, listamos sem `page` (uma página só,
  // com `page_size` alto) e não oferecemos o filtro por página.
  const params = listParamsFrom(await searchParams, ["kind", "is_active"], { ordering: "code", page_size: 100 });
  const { page: _ignoredPage, ...paramsWithoutPage } = params;
  void _ignoredPage;
  const page = await resource.list<AdSpaceListItem>("ad-placements", paramsWithoutPage);
  const newButton = hasPermission(session, "ad_placement", "create") ? (
    <Button asChild>
      <Link href="/espacos-publicitarios/novo"><Plus data-icon="inline-start" /> Novo espaço</Link>
    </Button>
  ) : undefined;

  return (
    <>
      <PageHeader title="Espaços publicitários" description="Posições de anúncio disponíveis nas páginas dos portais." crumbs={[{ label: "Espaços publicitários" }]} actions={newButton} />
      <Toolbar placeholder="Buscar por código ou nome…" filters={[{ name: "kind", label: "Formato", options: TYPES.map((t) => ({ value: t.value, label: t.label })) }, STATUS_FILTER]} />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "code", title: "Código", sortable: "code", className: "w-24", render: (e) => <Badge variant="secondary" className="font-mono">{e.code}</Badge> },
          { key: "name", title: "Nome", sortable: "name", render: (e) => <Link href={`/espacos-publicitarios/${e.id}`} className="font-medium hover:underline">{e.name}</Link> },
          { key: "page", title: "Página", sortable: "page", render: (e) => PAGE_LABEL[e.page] ?? e.page },
          { key: "kind", title: "Formato", sortable: "kind", render: (e) => TYPE_LABEL[e.kind] ?? e.kind },
          { key: "dimensoes", title: "Dimensões", render: (e) => <span className="font-mono text-xs">{e.width}×{e.height}</span> },
          { key: "monthly_price", title: "Valor mensal", sortable: "monthly_price", render: (e) => formatCurrency(e.monthly_price) },
          { key: "is_active", title: "Status", render: (e) => <StatusBadge active={e.is_active} /> },
        ]}
        actions={(e) => (
          <RowActions
            id={e.id}
            editHref={`/espacos-publicitarios/${e.id}`}
            resource="ad-placements"
            label={`o espaço ${e.code}`}
            revalidate={["/espacos-publicitarios"]}
            canEdit={hasPermission(session, "ad_placement", "update")}
            canDelete={hasPermission(session, "ad_placement", "delete")}
          />
        )}
        empty={{ title: "Nenhum espaço publicitário encontrado", description: "Cadastre os espaços antes de criar anúncios.", action: newButton }}
      />
      <PaginationBar page={page} />
    </>
  );
}
