import Link from "next/link";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { StatusBadge } from "@/components/data/status-badge";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import type { NeighborhoodListItem } from "@/features/neighborhoods/types";
import { STATUS_FILTER, lookupOptions } from "@/features/common/helpers";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Bairros" };

export default async function NeighborhoodsPage({ searchParams }: PageProps<"/bairros">) {
  const session = await requirePermission("neighborhood");
  const params = listParamsFrom(await searchParams, ["city__state", "city", "is_active"], { ordering: "name" });
  const stateFilter = params.city__state ? String(params.city__state) : undefined;
  const [page, states, cities] = await Promise.all([
    resource.list<NeighborhoodListItem>("neighborhoods", params),
    resource.lookup("states").catch(() => []),
    resource.lookup("cities", stateFilter ? { state: stateFilter } : {}).catch(() => []),
  ]);
  const newButton = hasPermission(session, "neighborhood", "create") ? (
    <Button asChild>
      <Link href="/bairros/novo"><Plus data-icon="inline-start" /> Novo bairro</Link>
    </Button>
  ) : undefined;

  return (
    <>
      <PageHeader title="Bairros" description="Bairros por cidade, usados na localização dos imóveis." crumbs={[{ label: "Bairros" }]} actions={newButton} />
      <Toolbar
        placeholder="Buscar por nome, slug ou cidade…"
        filters={[
          { name: "city__state", label: "Estado", options: lookupOptions(states), searchable: true },
          { name: "city", label: "Cidade", options: lookupOptions(cities), searchable: true },
          STATUS_FILTER,
        ]}
      />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "name", title: "Nome", sortable: "name", render: (b) => <Link href={`/bairros/${b.id}`} className="font-medium hover:underline">{b.name}</Link> },
          { key: "city_name", title: "Cidade", sortable: "city__name", render: (b) => `${b.city_name}/${b.state_code}` },
          { key: "slug", title: "Slug", sortable: "slug", render: (b) => <span className="font-mono text-xs text-muted-foreground">{b.slug}</span> },
          { key: "is_active", title: "Status", render: (b) => <StatusBadge active={b.is_active} /> },
          { key: "created_at", title: "Criado em", sortable: "created_at", render: (b) => formatDate(b.created_at) },
        ]}
        actions={(b) => (
          <RowActions
            id={b.id}
            editHref={`/bairros/${b.id}`}
            resource="neighborhoods"
            label={`o bairro ${b.name}`}
            revalidate={["/bairros"]}
            canEdit={hasPermission(session, "neighborhood", "update")}
            canDelete={hasPermission(session, "neighborhood", "delete")}
          />
        )}
        empty={{ title: "Nenhum bairro encontrado", description: "Ajuste os filtros ou cadastre um novo bairro.", action: newButton }}
      />
      <PaginationBar page={page} />
    </>
  );
}
