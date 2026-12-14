import Link from "next/link";
import { ImageOff, Images, Plus, Star } from "lucide-react";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { StatusBadge } from "@/components/data/status-badge";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { PROPERTY_STATUS, type PropertyListItem } from "@/features/properties/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import type { LookupOption } from "@/lib/api/types";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate, formatCurrency, formatNumber } from "@/lib/utils/format";

export const metadata = { title: "Imóveis" };

const FILTERS = ["advertiser", "property_type", "city", "status", "is_active", "ad_type"];

function Prices({ i }: { i: PropertyListItem }) {
  const items = [
    { label: "Venda", value: i.sale_price },
    { label: "Aluguel", value: i.rent_price },
    { label: "Temporada", value: i.seasonal_rent_price },
  ].filter((p) => p.value !== null && p.value !== "");
  if (!items.length) return <span className="text-muted-foreground">—</span>;
  return (
    <div className="flex flex-col gap-0.5 text-sm">
      {items.map((p) => (
        <span key={p.label}>
          <span className="text-xs text-muted-foreground">{p.label}: </span>
          <span className="font-medium tabular-nums">{formatCurrency(p.value)}</span>
        </span>
      ))}
    </div>
  );
}

export default async function PropertiesPage({ searchParams }: PageProps<"/imoveis">) {
  const session = await requirePermission("property");
  const params = listParamsFrom(await searchParams, FILTERS, { ordering: "-updated_at" });
  const [page, advertisers, types, cities] = await Promise.all([
    resource.list<PropertyListItem>("properties", params),
    resource.lookup("advertisers").catch(() => [] as LookupOption[]),
    resource.lookup("property-types").catch(() => [] as LookupOption[]),
    resource.lookup("cities").catch(() => [] as LookupOption[]),
  ]);
  const options = (l: LookupOption[]) => l.map((o) => ({ value: o.key, label: o.value }));
  const canEdit = hasPermission(session, "property", "update");

  return (
    <>
      <PageHeader
        title="Imóveis"
        description="Anúncios publicados pelos anunciantes nos portais."
        crumbs={[{ label: "Imóveis" }]}
        actions={
          hasPermission(session, "property", "create") && (
            <Button asChild>
              <Link href="/imoveis/novo"><Plus data-icon="inline-start" /> Novo imóvel</Link>
            </Button>
          )
        }
      />
      <Toolbar
        placeholder="Buscar por referência, título ou descrição…"
        filters={[
          { name: "advertiser", label: "Anunciante", options: options(advertisers) },
          { name: "property_type", label: "Tipo", options: options(types) },
          { name: "city", label: "Cidade", options: options(cities) },
          { name: "status", label: "Status", options: PROPERTY_STATUS.map((s) => ({ value: s.value, label: s.label })) },
          { name: "is_active", label: "Ativo", options: [{ value: "true", label: "Ativos" }, { value: "false", label: "Inativos" }] },
          { name: "ad_type", label: "Tipo do anúncio", options: [{ value: "NORMAL", label: "Normal" }, { value: "FEATURED", label: "Destaque" }, { value: "SUPER_FEATURED", label: "Superdestaque" }] },
        ]}
      />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          {
            key: "cover_photo_url",
            title: "",
            className: "w-16",
            render: (i) => (
              <div className="flex size-12 items-center justify-center overflow-hidden rounded-md border bg-muted">
                {i.cover_photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element -- URL servida pela API; sem otimização do Next.
                  <img src={i.cover_photo_url} alt="" className="size-full object-cover" loading="lazy" />
                ) : (
                  <ImageOff className="size-4 text-muted-foreground" aria-hidden />
                )}
              </div>
            ),
          },
          { key: "reference_code", title: "Ref.", sortable: "reference_code", render: (i) => <span className="font-mono text-xs">{i.reference_code}</span> },
          {
            key: "title",
            title: "Título",
            sortable: "title",
            render: (i) => (
              <div className="max-w-xs">
                <Link href={`/imoveis/${i.id}`} className="font-medium hover:underline">{i.title || "(sem título)"}</Link>
                <p className="truncate text-xs text-muted-foreground">{i.advertiser_name}</p>
              </div>
            ),
          },
          { key: "property_type_name", title: "Tipo" },
          {
            key: "city_name",
            title: "Localização",
            render: (i) => (
              <span>
                {i.city_name}
                {i.neighborhood_name && <span className="block text-xs text-muted-foreground">{i.neighborhood_name}</span>}
              </span>
            ),
          },
          { key: "precos", title: "Valores", sortable: "sale_price", render: (i) => <Prices i={i} /> },
          {
            key: "status",
            title: "Status",
            sortable: "status",
            render: (i) => (
              <div className="flex flex-wrap gap-1">
                <Badge variant={i.status === "PUBLISHED" ? "default" : "secondary"}>{i.status === "PUBLISHED" ? "Publicado" : "Rascunho"}</Badge>
                <StatusBadge active={i.is_active} />
                {i.ad_type === "SUPER_FEATURED" && <Badge className="gap-1"><Star className="size-3" /> Superdestaque</Badge>}
                {i.ad_type === "FEATURED" && <Badge variant="outline" className="gap-1 border-warning/40 text-warning"><Star className="size-3" /> Destaque</Badge>}
              </div>
            ),
          },
          {
            key: "views_count",
            title: "Visualizações",
            className: "text-right",
            render: (i) => <span className="block text-right tabular-nums">{formatNumber(i.views_count ?? 0)}</span>,
          },
          { key: "updated_at", title: "Atualizado", sortable: "updated_at", render: (i) => formatDate(i.updated_at, true) },
        ]}
        actions={(i) => (
          <RowActions
            id={i.id}
            editHref={`/imoveis/${i.id}`}
            resource="properties"
            label={`o imóvel ${i.reference_code}`}
            revalidate={["/imoveis"]}
            canEdit={canEdit}
            canDelete={hasPermission(session, "property", "delete")}
            extras={
              canEdit && (
                <DropdownMenuItem asChild>
                  <Link href={`/imoveis/${i.id}/fotos`}><Images /> Fotos</Link>
                </DropdownMenuItem>
              )
            }
          />
        )}
        empty={{ title: "Nenhum imóvel encontrado", description: "Cadastre o primeiro imóvel ou ajuste os filtros." }}
      />
      <PaginationBar page={page} />
    </>
  );
}
