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
import type { PropertyTypeListItem } from "@/features/property-types/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Tipos de imóvel" };

export default async function PropertyTypesPage({ searchParams }: PageProps<"/tipos-de-imovel">) {
  const session = await requirePermission("property_type");
  const params = listParamsFrom(await searchParams, ["is_active", "is_residential"], { ordering: "sort_order" });
  const page = await resource.list<PropertyTypeListItem>("property-types", params);
  const newButton = hasPermission(session, "property_type", "create") ? (
    <Button asChild>
      <Link href="/tipos-de-imovel/novo"><Plus data-icon="inline-start" /> Novo tipo</Link>
    </Button>
  ) : undefined;

  return (
    <>
      <PageHeader title="Tipos de imóvel" description="Apartamento, casa, terreno… usados no cadastro e na importação." crumbs={[{ label: "Tipos de imóvel" }]} actions={newButton} />
      <Toolbar
        placeholder="Buscar por nome ou slug…"
        filters={[
          STATUS_FILTER,
          { name: "is_residential", label: "Categoria", options: [{ value: "true", label: "Residenciais" }, { value: "false", label: "Não residenciais" }] },
        ]}
      />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "sort_order", title: "#", sortable: "sort_order", className: "w-14 text-muted-foreground", render: (t) => t.sort_order },
          { key: "name", title: "Nome", sortable: "name", render: (t) => <Link href={`/tipos-de-imovel/${t.id}`} className="font-medium hover:underline">{t.name}</Link> },
          { key: "slug", title: "Slug", sortable: "slug", render: (t) => <span className="font-mono text-xs text-muted-foreground">{t.slug}</span> },
          { key: "is_residential", title: "Categoria", render: (t) => <Badge variant={t.is_residential ? "secondary" : "outline"}>{t.is_residential ? "Residencial" : "Não residencial"}</Badge> },
          { key: "is_active", title: "Status", render: (t) => <StatusBadge active={t.is_active} /> },
        ]}
        actions={(t) => (
          <RowActions
            id={t.id}
            editHref={`/tipos-de-imovel/${t.id}`}
            resource="property-types"
            label={`o tipo ${t.name}`}
            revalidate={["/tipos-de-imovel"]}
            canEdit={hasPermission(session, "property_type", "update")}
            canDelete={hasPermission(session, "property_type", "delete")}
          />
        )}
        empty={{ title: "Nenhum tipo de imóvel encontrado", action: newButton }}
      />
      <PaginationBar page={page} />
    </>
  );
}
