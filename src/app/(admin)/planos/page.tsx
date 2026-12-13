import Link from "next/link";
import { Plus, Star } from "lucide-react";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { StatusBadge } from "@/components/data/status-badge";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { STATUS_FILTER } from "@/features/common/helpers";
import type { PlanListItem } from "@/features/plans/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatCurrency, formatNumber } from "@/lib/utils/format";

export const metadata = { title: "Planos" };

export default async function PlansPage({ searchParams }: PageProps<"/planos">) {
  const session = await requirePermission("plan");
  const params = listParamsFrom(await searchParams, ["is_active", "is_recommended", "is_owner_only"], { ordering: "sort_order" });
  const page = await resource.list<PlanListItem>("plans", params);
  const newButton = hasPermission(session, "plan", "create") ? (
    <Button asChild>
      <Link href="/planos/novo"><Plus data-icon="inline-start" /> Novo plano</Link>
    </Button>
  ) : undefined;

  return (
    <>
      <PageHeader title="Planos" description="Planos contratados pelos anunciantes, com limites e recursos." crumbs={[{ label: "Planos" }]} actions={newButton} />
      <Toolbar
        placeholder="Buscar por nome ou slug…"
        filters={[
          STATUS_FILTER,
          { name: "is_recommended", label: "Recomendado", options: [{ value: "true", label: "Recomendados" }, { value: "false", label: "Não recomendados" }] },
          { name: "is_owner_only", label: "Público", options: [{ value: "true", label: "Só proprietários" }, { value: "false", label: "Imobiliárias" }] },
        ]}
      />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "sort_order", title: "#", sortable: "sort_order", className: "w-14 text-muted-foreground", render: (p) => p.sort_order },
          {
            key: "name",
            title: "Nome",
            sortable: "name",
            render: (p) => (
              <span className="flex items-center gap-2">
                <Link href={`/planos/${p.id}`} className="font-medium hover:underline">{p.name}</Link>
                {p.is_recommended && <Badge variant="default" className="gap-1"><Star className="size-3" aria-hidden /> Recomendado</Badge>}
              </span>
            ),
          },
          { key: "slug", title: "Slug", render: (p) => <span className="font-mono text-xs text-muted-foreground">{p.slug}</span> },
          { key: "monthly_price", title: "Mensalidade", sortable: "monthly_price", render: (p) => (p.monthly_price === null ? <span className="text-muted-foreground">Sob consulta</span> : formatCurrency(p.monthly_price)) },
          { key: "property_limit", title: "Imóveis", className: "text-right", render: (p) => formatNumber(p.property_limit) },
          { key: "photo_limit", title: "Fotos", className: "text-right", render: (p) => formatNumber(p.photo_limit) },
          { key: "featured_limit", title: "Destaques", className: "text-right", render: (p) => formatNumber(p.featured_limit) },
          { key: "is_active", title: "Status", render: (p) => <StatusBadge active={p.is_active} /> },
        ]}
        actions={(p) => (
          <RowActions
            id={p.id}
            editHref={`/planos/${p.id}`}
            resource="plans"
            label={`o plano ${p.name}`}
            revalidate={["/planos"]}
            canEdit={hasPermission(session, "plan", "update")}
            canDelete={hasPermission(session, "plan", "delete")}
          />
        )}
        empty={{ title: "Nenhum plano encontrado", description: "Cadastre os planos oferecidos aos anunciantes.", action: newButton }}
      />
      <PaginationBar page={page} />
    </>
  );
}
