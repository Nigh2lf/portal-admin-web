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
import type { CityListItem } from "@/features/cities/types";
import { STATUS_FILTER, lookupOptions } from "@/features/common/helpers";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Cidades" };

export default async function CitiesPage({ searchParams }: PageProps<"/cidades">) {
  const session = await requirePermission("city");
  const params = listParamsFrom(await searchParams, ["state", "is_active"], { ordering: "name" });
  const [page, states] = await Promise.all([resource.list<CityListItem>("cities", params), resource.lookup("states").catch(() => [])]);
  const newButton = hasPermission(session, "city", "create") ? (
    <Button asChild>
      <Link href="/cidades/novo"><Plus data-icon="inline-start" /> Nova cidade</Link>
    </Button>
  ) : undefined;

  return (
    <>
      <PageHeader title="Cidades" description="Cidades atendidas pelos portais e usadas nos imóveis." crumbs={[{ label: "Cidades" }]} actions={newButton} />
      <Toolbar placeholder="Buscar por nome, slug ou UF…" filters={[{ name: "state", label: "Estado", options: lookupOptions(states), searchable: true }, STATUS_FILTER]} />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "name", title: "Nome", sortable: "name", render: (c) => <Link href={`/cidades/${c.id}`} className="font-medium hover:underline">{c.name}</Link> },
          { key: "state_code", title: "UF", sortable: "state__code", className: "w-20", render: (c) => <Badge variant="secondary" className="font-mono">{c.state_code}</Badge> },
          { key: "slug", title: "Slug", sortable: "slug", render: (c) => <span className="font-mono text-xs text-muted-foreground">{c.slug}</span> },
          { key: "is_active", title: "Status", render: (c) => <StatusBadge active={c.is_active} labels={["Ativa", "Inativa"]} /> },
          { key: "created_at", title: "Criada em", sortable: "created_at", render: (c) => formatDate(c.created_at) },
        ]}
        actions={(c) => (
          <RowActions
            id={c.id}
            editHref={`/cidades/${c.id}`}
            resource="cities"
            label={`a cidade ${c.name}/${c.state_code}`}
            revalidate={["/cidades"]}
            canEdit={hasPermission(session, "city", "update")}
            canDelete={hasPermission(session, "city", "delete")}
          />
        )}
        empty={{ title: "Nenhuma cidade encontrada", description: "Ajuste os filtros ou cadastre uma nova cidade.", action: newButton }}
      />
      <PaginationBar page={page} />
    </>
  );
}
