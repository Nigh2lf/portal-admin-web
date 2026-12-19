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
import { LinkRejectedFeature, RefreshRejectedFeatures } from "@/features/features/rejected-feature-actions";
import { SCOPES, SCOPE_LABEL, type FeatureListItem, type RejectedFeatureItem } from "@/features/features/types";
import { STATUS_FILTER } from "@/features/common/helpers";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Características" };

const SCOPE_FILTER = { name: "scope", label: "Escopo", options: SCOPES.map((e) => ({ value: e.value, label: e.label })) };

function CatalogTabs({ active }: { active: "catalog" | "rejected" }) {
  const tabs = [
    { key: "catalog" as const, label: "Catálogo", href: "/caracteristicas" },
    { key: "rejected" as const, label: "Rejeitadas", href: "/caracteristicas?tab=rejeitadas" },
  ];
  return (
    <div className="mb-4 inline-flex w-fit items-center gap-1 rounded-lg bg-muted p-[3px]">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          className={cn(
            "rounded-md px-3 py-1 text-sm font-medium transition-colors",
            active === t.key ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {t.label}
        </Link>
      ))}
    </div>
  );
}

/** Nomes que os feeds XML mandam e o catálogo não reconhece; aceitar um grava o sinônimo na característica escolhida. */
async function RejectedFeatures({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  const params = listParamsFrom(sp, ["scope"], { ordering: "-properties_count" });
  const [page, propertyOptions, condominiumOptions] = await Promise.all([
    resource.list<RejectedFeatureItem>("rejected-features", params),
    resource.lookup("features", { scope: "PROPERTY" }),
    resource.lookup("features", { scope: "CONDOMINIUM" }),
  ]);
  const options = { PROPERTY: propertyOptions, CONDOMINIUM: condominiumOptions };

  return (
    <>
      <PageHeader
        title="Características rejeitadas"
        description="Nomes que vieram dos feeds XML e não existem no catálogo. Eles aparecem só no anúncio que os trouxe. Aceite um nome apontando para a característica certa: ele vira sinônimo dela e a importação passa a reconhecê-lo."
        crumbs={[{ label: "Características", href: "/caracteristicas" }, { label: "Rejeitadas" }]}
        actions={<RefreshRejectedFeatures />}
      />
      <CatalogTabs active="rejected" />
      <Toolbar placeholder="Buscar por nome…" filters={[SCOPE_FILTER]} />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "scope", title: "Escopo", render: (c) => <Badge variant={c.scope === "PROPERTY" ? "secondary" : "outline"}>{SCOPE_LABEL[c.scope]}</Badge> },
          { key: "name", title: "Nome no feed", sortable: "name", render: (c) => <span className="font-medium">{c.name}</span> },
          { key: "properties_count", title: "Imóveis", sortable: "properties_count", className: "w-24 tabular-nums", render: (c) => c.properties_count },
          { key: "last_seen_at", title: "Visto em", sortable: "last_seen_at", className: "text-muted-foreground", render: (c) => formatDate(c.last_seen_at) },
        ]}
        actions={(c) => <LinkRejectedFeature id={c.id} name={c.name} options={options[c.scope]} />}
        empty={{ title: "Nenhuma característica rejeitada" }}
      />
      <PaginationBar page={page} />
    </>
  );
}

export default async function FeaturesPage({ searchParams }: PageProps<"/caracteristicas">) {
  const session = await requirePermission("feature");
  const sp = await searchParams;
  if (sp.tab === "rejeitadas") return <RejectedFeatures sp={sp} />;
  const params = listParamsFrom(sp, ["scope", "is_active"], { ordering: "scope" });
  const page = await resource.list<FeatureListItem>("features", params);
  const newButton = hasPermission(session, "feature", "create") ? (
    <Button asChild>
      <Link href="/caracteristicas/novo"><Plus data-icon="inline-start" /> Nova característica</Link>
    </Button>
  ) : undefined;

  return (
    <>
      <PageHeader title="Características" description="Infraestrutura do imóvel e do condomínio exibida nos anúncios." crumbs={[{ label: "Características" }]} actions={newButton} />
      <CatalogTabs active="catalog" />
      <Toolbar placeholder="Buscar por nome ou slug…" filters={[SCOPE_FILTER, STATUS_FILTER]} />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "scope", title: "Escopo", sortable: "scope", render: (c) => <Badge variant={c.scope === "PROPERTY" ? "secondary" : "outline"}>{SCOPE_LABEL[c.scope]}</Badge> },
          { key: "sort_order", title: "#", sortable: "sort_order", className: "w-14 text-muted-foreground", render: (c) => c.sort_order },
          { key: "name", title: "Nome", sortable: "name", render: (c) => <Link href={`/caracteristicas/${c.id}`} className="font-medium hover:underline">{c.name}</Link> },
          { key: "slug", title: "Slug", render: (c) => <span className="font-mono text-xs text-muted-foreground">{c.slug}</span> },
          { key: "import_aliases", title: "Também aceita", className: "text-sm text-muted-foreground", render: (c) => (c.import_aliases?.length ? c.import_aliases.join(", ") : "—") },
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
