import Link from "next/link";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { ViewAction } from "@/features/shared/view-action";
import { PeriodFilter } from "@/features/shared/period-filter";
import { DeletedFilter } from "@/features/leads/deleted-filter";
import { PERIOD_FILTERS, advertiserSelectFilter, portalSelectFilter } from "@/features/shared/filters";
import { priceRange } from "@/features/leads/price";
import { PURPOSES, purposeLabel, type PropertyRequestListItem } from "@/features/leads/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Encomendas" };

export default async function PropertyRequestsPage({ searchParams }: PageProps<"/encomendas">) {
  const session = await requirePermission("property_request");
  const params = listParamsFrom(await searchParams, ["portal", "advertiser", "purpose", "is_partner_broadcast", "deleted", ...PERIOD_FILTERS], { ordering: "-created_at" });
  const [page, fPortal, fAdvertiser] = await Promise.all([
    resource.list<PropertyRequestListItem>("property-requests", params),
    portalSelectFilter(),
    advertiserSelectFilter(),
  ]);

  return (
    <>
      <PageHeader
        title="Encomendas"
        description="Pedidos de imóvel feitos por visitantes que não encontraram o que procuravam. Abra a encomenda para enviá-la aos anunciantes parceiros."
        crumbs={[{ label: "Encomendas" }]}
      />
      <Toolbar
        placeholder="Buscar por nome, e-mail ou telefone…"
        filters={[
          { name: "purpose", label: "Finalidade", options: Object.entries(PURPOSES).map(([value, label]) => ({ value, label })) },
          { name: "is_partner_broadcast", label: "Parceiros", options: [{ value: "true", label: "Enviada a parceiros" }, { value: "false", label: "Ainda não enviada" }] },
          fPortal,
          fAdvertiser,
        ]}
      >
        <DeletedFilter />
        <PeriodFilter />
      </Toolbar>
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "created_at", title: "Recebida em", sortable: "created_at", render: (e) => formatDate(e.created_at, true) },
          { key: "name", title: "Nome", sortable: "name", render: (e) => <Link href={`/encomendas/${e.id}`} className="font-medium hover:underline">{e.name}</Link> },
          { key: "purpose", title: "Finalidade", sortable: "purpose", render: (e) => <Badge variant="outline">{purposeLabel(e.purpose)}</Badge> },
          {
            key: "search",
            title: "Procura",
            render: (e) => {
              const local = [e.neighborhood_name, e.city_name].filter(Boolean).join(", ");
              return (
                <div className="flex flex-col text-sm">
                  <span>{e.property_type_name || "Qualquer tipo"}</span>
                  {local && <span className="text-muted-foreground">{local}</span>}
                </div>
              );
            },
          },
          { key: "preco", title: "Faixa de preço", render: (e) => <span className="whitespace-nowrap tabular-nums">{priceRange(e.min_price, e.max_price)}</span> },
          { key: "is_partner_broadcast", title: "Parceiros", render: (e) => (e.is_partner_broadcast ? <Badge variant="secondary">Enviada a parceiros</Badge> : <span className="text-muted-foreground">Ainda não</span>) },
        ]}
        actions={(e) => (
          <RowActions
            id={e.id}
            resource="property-requests"
            label={`a encomenda de ${e.name}`}
            revalidate={["/encomendas"]}
            canDelete={params.deleted !== "true" && hasPermission(session, "property_request", "delete")}
            extras={<ViewAction href={`/encomendas/${e.id}`} />}
          />
        )}
        empty={{ title: "Nenhuma encomenda encontrada", description: "As encomendas chegam pelos formulários dos portais públicos." }}
      />
      <PaginationBar page={page} />
    </>
  );
}
