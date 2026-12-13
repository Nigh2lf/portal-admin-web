import Link from "next/link";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { StatusBadge } from "@/components/data/status-badge";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import type { TipListItem } from "@/features/tips/types";
import { portalSelectFilter } from "@/features/shared/filters";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Dicas" };

export default async function TipsPage({ searchParams }: PageProps<"/dicas">) {
  const session = await requirePermission("tip");
  const params = listParamsFrom(await searchParams, ["portal", "is_active"], { ordering: "sort_order" });
  const [page, fPortal] = await Promise.all([resource.list<TipListItem>("tips", params), portalSelectFilter()]);

  return (
    <>
      <PageHeader
        title="Dicas"
        description="Conteúdos curtos exibidos nos portais. Sem portal, a dica vale para todos."
        crumbs={[{ label: "Dicas" }]}
        actions={
          hasPermission(session, "tip", "create") && (
            <Button asChild>
              <Link href="/dicas/novo"><Plus data-icon="inline-start" /> Nova dica</Link>
            </Button>
          )
        }
      />
      <Toolbar
        placeholder="Buscar por título ou conteúdo…"
        filters={[fPortal, { name: "is_active", label: "Status", options: [{ value: "true", label: "Ativas" }, { value: "false", label: "Inativas" }] }]}
      />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "sort_order", title: "Ordem", sortable: "sort_order", className: "w-20 tabular-nums" },
          { key: "title", title: "Título", sortable: "title", render: (d) => <Link href={`/dicas/${d.id}`} className="font-medium hover:underline">{d.title}</Link> },
          { key: "portal_name", title: "Portal", render: (d) => d.portal_name ?? <span className="text-muted-foreground">Todos</span> },
          { key: "is_active", title: "Status", render: (d) => <StatusBadge active={d.is_active} labels={["Ativa", "Inativa"]} /> },
          { key: "published_at", title: "Publicada em", sortable: "published_at", render: (d) => formatDate(d.published_at, true) },
        ]}
        actions={(d) => (
          <RowActions
            id={d.id}
            editHref={`/dicas/${d.id}`}
            resource="tips"
            label={`a dica "${d.title}"`}
            revalidate={["/dicas"]}
            canEdit={hasPermission(session, "tip", "update")}
            canDelete={hasPermission(session, "tip", "delete")}
          />
        )}
        empty={{ title: "Nenhuma dica cadastrada" }}
      />
      <PaginationBar page={page} />
    </>
  );
}
