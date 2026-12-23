import Link from "next/link";
import { Globe, Plus } from "lucide-react";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { StatusBadge } from "@/components/data/status-badge";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { STATUS_FILTER, lookupOptions } from "@/features/common/helpers";
import { mediaUrl } from "@/features/common/media";
import type { PortalListItem } from "@/features/portals/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Portais" };

export default async function PortalsPage({ searchParams }: PageProps<"/portais">) {
  const session = await requirePermission("portal");
  const params = listParamsFrom(await searchParams, ["is_active", "main_city"], { ordering: "name" });
  const [page, cities] = await Promise.all([resource.list<PortalListItem>("portals", params), resource.lookup("cities").catch(() => [])]);
  const newButton = hasPermission(session, "portal", "create") ? (
    <Button asChild>
      <Link href="/portais/novo"><Plus data-icon="inline-start" /> Novo portal</Link>
    </Button>
  ) : undefined;

  return (
    <>
      <PageHeader title="Portais" description="Sites de imóveis publicados, cada um com domínio, cidades e identidade próprios." crumbs={[{ label: "Portais" }]} actions={newButton} />
      <Toolbar placeholder="Buscar por nome, slug ou domínio…" filters={[{ name: "main_city", label: "Cidade principal", options: lookupOptions(cities), searchable: true }, STATUS_FILTER]} />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          {
            key: "name",
            title: "Portal",
            sortable: "name",
            render: (p) => {
              const logo = mediaUrl(p.logo_url);
              return (
                <span className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted">
                    {logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={logo} alt="" className="size-full object-contain" />
                    ) : (
                      <Globe className="size-4 text-muted-foreground" aria-hidden />
                    )}
                  </span>
                  <span className="flex flex-col">
                    <Link href={`/portais/${p.id}`} className="font-medium hover:underline">{p.name}</Link>
                    <span className="font-mono text-xs text-muted-foreground">{p.slug}</span>
                  </span>
                </span>
              );
            },
          },
          { key: "domain", title: "Domínio", sortable: "domain", render: (p) => <a href={`https://${p.domain}`} target="_blank" rel="noreferrer" className="hover:underline">{p.domain}</a> },
          { key: "main_city_name", title: "Cidade principal", render: (p) => p.main_city_name ?? "Nenhuma (Região Serrana do RJ)" },
          { key: "email", title: "E-mail" },
          { key: "is_active", title: "Status", render: (p) => <StatusBadge active={p.is_active} /> },
          { key: "created_at", title: "Criado em", sortable: "created_at", render: (p) => formatDate(p.created_at) },
        ]}
        actions={(p) => (
          <RowActions
            id={p.id}
            editHref={`/portais/${p.id}`}
            resource="portals"
            label={`o portal ${p.name}`}
            revalidate={["/portais"]}
            canEdit={hasPermission(session, "portal", "update")}
            canDelete={hasPermission(session, "portal", "delete")}
          />
        )}
        empty={{ title: "Nenhum portal encontrado", description: "Cadastre o primeiro portal para começar a publicar imóveis.", action: newButton }}
      />
      <PaginationBar page={page} />
    </>
  );
}
