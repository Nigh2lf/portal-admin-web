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
import { SCOPES, SCOPE_LABEL, type FeatureListItem } from "@/features/features/types";
import { STATUS_FILTER } from "@/features/common/helpers";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Características" };

export default async function FeaturesPage({ searchParams }: PageProps<"/caracteristicas">) {
  const session = await requirePermission("feature");
  const params = listParamsFrom(await searchParams, ["scope", "is_active"], { ordering: "scope" });
  const page = await resource.list<FeatureListItem>("features", params);
  const newButton = hasPermission(session, "feature", "create") ? (
    <Button asChild>
      <Link href="/caracteristicas/novo"><Plus data-icon="inline-start" /> Nova característica</Link>
    </Button>
  ) : undefined;

  return (
    <>
      <PageHeader title="Características" description="Infraestrutura do imóvel e do condomínio exibida nos anúncios." crumbs={[{ label: "Características" }]} actions={newButton} />
      <Toolbar
        placeholder="Buscar por nome ou slug…"
        filters={[{ name: "scope", label: "Escopo", options: SCOPES.map((e) => ({ value: e.value, label: e.label })) }, STATUS_FILTER]}
      />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "scope", title: "Escopo", sortable: "scope", render: (c) => <Badge variant={c.scope === "PROPERTY" ? "secondary" : "outline"}>{SCOPE_LABEL[c.scope]}</Badge> },
          { key: "sort_order", title: "#", sortable: "sort_order", className: "w-14 text-muted-foreground", render: (c) => c.sort_order },
          { key: "name", title: "Nome", sortable: "name", render: (c) => <Link href={`/caracteristicas/${c.id}`} className="font-medium hover:underline">{c.name}</Link> },
          { key: "slug", title: "Slug", render: (c) => <span className="font-mono text-xs text-muted-foreground">{c.slug}</span> },
          { key: "is_active", title: "Status", render: (c) => <StatusBadge active={c.is_active} labels={["Ativa", "Inativa"]} /> },
        ]}
        actions={(c) => (
          <RowActions
            id={c.id}
            editHref={`/caracteristicas/${c.id}`}
            resource="features"
            label={`a característica ${c.name}`}
            revalidate={["/caracteristicas"]}
            canEdit={hasPermission(session, "feature", "update")}
            canDelete={hasPermission(session, "feature", "delete")}
          />
        )}
        empty={{ title: "Nenhuma característica encontrada", action: newButton }}
      />
      <PaginationBar page={page} />
    </>
  );
}
