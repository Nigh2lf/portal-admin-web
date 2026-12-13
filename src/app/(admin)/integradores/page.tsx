import Link from "next/link";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { StatusBadge } from "@/components/data/status-badge";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { STATUS_FILTER } from "@/features/common/helpers";
import type { IntegratorListItem } from "@/features/integrators/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Integradores" };

export default async function IntegratorsPage({ searchParams }: PageProps<"/integradores">) {
  const session = await requirePermission("integrator");
  const params = listParamsFrom(await searchParams, ["is_active"], { ordering: "name" });
  const page = await resource.list<IntegratorListItem>("integrators", params);
  const newButton = hasPermission(session, "integrator", "create") ? (
    <Button asChild>
      <Link href="/integradores/novo"><Plus data-icon="inline-start" /> Novo integrador</Link>
    </Button>
  ) : undefined;

  return (
    <>
      <PageHeader title="Integradores" description="Sistemas de XML/CRM que alimentam os imóveis dos anunciantes." crumbs={[{ label: "Integradores" }]} actions={newButton} />
      <Toolbar placeholder="Buscar por nome ou slug…" filters={[STATUS_FILTER]} />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "name", title: "Nome", sortable: "name", render: (i) => <Link href={`/integradores/${i.id}`} className="font-medium hover:underline">{i.name}</Link> },
          { key: "slug", title: "Slug", sortable: "slug", render: (i) => <span className="font-mono text-xs text-muted-foreground">{i.slug}</span> },
          { key: "is_active", title: "Status", render: (i) => <StatusBadge active={i.is_active} /> },
          { key: "created_at", title: "Criado em", sortable: "created_at", render: (i) => formatDate(i.created_at) },
        ]}
        actions={(i) => (
          <RowActions
            id={i.id}
            editHref={`/integradores/${i.id}`}
            resource="integrators"
            label={`o integrador ${i.name}`}
            revalidate={["/integradores"]}
            canEdit={hasPermission(session, "integrator", "update")}
            canDelete={hasPermission(session, "integrator", "delete")}
          />
        )}
        empty={{ title: "Nenhum integrador encontrado", action: newButton }}
      />
      <PaginationBar page={page} />
    </>
  );
}
