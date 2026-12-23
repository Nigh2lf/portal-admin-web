import Link from "next/link";
import { ImageIcon, Plus } from "lucide-react";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { StatusBadge } from "@/components/data/status-badge";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import type { BannerListItem } from "@/features/banners/types";
import { STATUS_FILTER, lookupOptions } from "@/features/common/helpers";
import { mediaUrl } from "@/features/common/media";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Banners do hero" };

function Thumbnail({ url }: { url: string | null }) {
  const src = mediaUrl(url);
  return (
    <span className="flex h-10 w-20 items-center justify-center overflow-hidden rounded border bg-muted">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        <ImageIcon className="size-4 text-muted-foreground" aria-hidden />
      )}
    </span>
  );
}

export default async function BannersPage({ searchParams }: PageProps<"/banners">) {
  const session = await requirePermission("banner");
  const params = listParamsFrom(await searchParams, ["portal", "is_active"], { ordering: "-created_at" });
  const [page, portals] = await Promise.all([resource.list<BannerListItem>("banners", params), resource.lookup("portals").catch(() => [])]);
  const newButton = hasPermission(session, "banner", "create") ? (
    <Button asChild>
      <Link href="/banners/novo"><Plus data-icon="inline-start" /> Novo banner</Link>
    </Button>
  ) : undefined;

  return (
    <>
      <PageHeader title="Banners do hero" description="Imagens de fundo da home e das páginas internas de cada portal." crumbs={[{ label: "Banners do hero" }]} actions={newButton} />
      <Toolbar placeholder="Buscar por portal…" filters={[{ name: "portal", label: "Portal", options: lookupOptions(portals), searchable: true }, STATUS_FILTER]} />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "home_image_url", title: "Home", className: "w-24", render: (b) => <Link href={`/banners/${b.id}`}><Thumbnail url={b.home_image_url} /></Link> },
          { key: "inner_image_url", title: "Internas", className: "w-24", render: (b) => <Thumbnail url={b.inner_image_url} /> },
          { key: "portal_name", title: "Portal", render: (b) => <Link href={`/banners/${b.id}`} className="font-medium hover:underline">{b.portal_name ?? "Todos os portais"}</Link> },
          { key: "is_active", title: "Status", sortable: "is_active", render: (b) => <StatusBadge active={b.is_active} /> },
          { key: "created_at", title: "Criado em", sortable: "created_at", render: (b) => formatDate(b.created_at) },
        ]}
        actions={(b) => (
          <RowActions
            id={b.id}
            editHref={`/banners/${b.id}`}
            resource="banners"
            label={`o banner de ${b.portal_name ?? "todos os portais"}`}
            revalidate={["/banners"]}
            canEdit={hasPermission(session, "banner", "update")}
            canDelete={hasPermission(session, "banner", "delete")}
          />
        )}
        empty={{ title: "Nenhum banner encontrado", description: "Cadastre as imagens de fundo do hero.", action: newButton }}
      />
      <PaginationBar page={page} />
    </>
  );
}
