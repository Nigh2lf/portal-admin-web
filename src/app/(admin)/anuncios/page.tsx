import Link from "next/link";
import { ImageIcon, Plus } from "lucide-react";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { StatusBadge } from "@/components/data/status-badge";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AdListItem } from "@/features/ads/types";
import { STATUS_FILTER, lookupOptions } from "@/features/common/helpers";
import { mediaUrl } from "@/features/common/media";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Anúncios" };

export default async function AdsPage({ searchParams }: PageProps<"/anuncios">) {
  const session = await requirePermission("ad");
  const params = listParamsFrom(await searchParams, ["portal", "placement", "is_active"], { ordering: "-created_at" });
  const [page, portals, adSpaces] = await Promise.all([
    resource.list<AdListItem>("ads", params),
    resource.lookup("portals").catch(() => []),
    resource.lookup("ad-placements").catch(() => []),
  ]);
  const newButton = hasPermission(session, "ad", "create") ? (
    <Button asChild>
      <Link href="/anuncios/novo"><Plus data-icon="inline-start" /> Novo anúncio</Link>
    </Button>
  ) : undefined;

  return (
    <>
      <PageHeader title="Anúncios" description="Peças publicitárias veiculadas nos espaços de cada portal." crumbs={[{ label: "Anúncios" }]} actions={newButton} />
      <Toolbar
        placeholder="Buscar por nome, link ou portal…"
        filters={[
          { name: "portal", label: "Portal", options: lookupOptions(portals), searchable: true },
          { name: "placement", label: "Espaço", options: lookupOptions(adSpaces), searchable: true },
          STATUS_FILTER,
        ]}
      />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          {
            key: "image_url",
            title: "Imagem",
            className: "w-20",
            render: (a) => {
              const src = mediaUrl(a.image_url);
              return (
                <span className="flex h-10 w-16 items-center justify-center overflow-hidden rounded border bg-muted">
                  {src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt="" className="size-full object-contain" />
                  ) : (
                    <ImageIcon className="size-4 text-muted-foreground" aria-hidden />
                  )}
                </span>
              );
            },
          },
          { key: "name", title: "Nome", sortable: "name", render: (a) => <Link href={`/anuncios/${a.id}`} className="font-medium hover:underline">{a.name}</Link> },
          { key: "portal_name", title: "Portal" },
          { key: "placement", title: "Espaço", render: (a) => <span className="flex items-center gap-2"><Badge variant="secondary" className="font-mono">{a.placement_code}</Badge>{a.placement_name}</span> },
          { key: "starts_at", title: "Início", sortable: "starts_at", render: (a) => formatDate(a.starts_at, true) },
          { key: "ends_at", title: "Fim", sortable: "ends_at", render: (a) => formatDate(a.ends_at, true) },
          { key: "is_active", title: "Status", sortable: "is_active", render: (a) => <StatusBadge active={a.is_active} /> },
        ]}
        actions={(a) => (
          <RowActions
            id={a.id}
            editHref={`/anuncios/${a.id}`}
            resource="ads"
            label={`o anúncio ${a.name}`}
            revalidate={["/anuncios"]}
            canEdit={hasPermission(session, "ad", "update")}
            canDelete={hasPermission(session, "ad", "delete")}
          />
        )}
        empty={{ title: "Nenhum anúncio encontrado", description: "Ajuste os filtros ou cadastre um novo anúncio.", action: newButton }}
      />
      <PaginationBar page={page} />
    </>
  );
}
