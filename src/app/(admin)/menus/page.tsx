import Link from "next/link";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { StatusBadge } from "@/components/data/status-badge";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ReorderButtons } from "@/features/menus/reorder";
import type { MenuItemListItem } from "@/features/menus/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Menus do site" };

export default async function MenusPage({ searchParams }: PageProps<"/menus">) {
  const session = await requirePermission("portal_menu_item");
  const sp = await searchParams;
  const portals = await resource.lookup("portals").catch(() => []);
  const selectedPortal = (typeof sp.portal === "string" && sp.portal) || portals[0]?.key || "";
  const params = listParamsFrom({ ...sp, portal: selectedPortal }, ["portal", "is_active"], { ordering: "sort_order", page_size: 100 });
  const page = selectedPortal ? await resource.list<MenuItemListItem>("portal-menu-items", params) : { results: [], count: 0, page: 1, page_size: 100, total_pages: 1, next: null, previous: null };
  const ids = page.results.map((m) => m.id);
  const canReorder = hasPermission(session, "portal_menu_item", "create") && !sp.search && !sp.is_active && params.ordering === "sort_order";

  return (
    <>
      <PageHeader
        title="Menus do site"
        description="Itens do cabeçalho de cada portal. A ordem aqui é a ordem no site."
        crumbs={[{ label: "Menus do site" }]}
        actions={hasPermission(session, "portal_menu_item", "create") && (
          <Button asChild><Link href={`/menus/novo?portal=${selectedPortal}`}><Plus data-icon="inline-start" /> Novo item</Link></Button>
        )}
      />
      <Toolbar
        placeholder="Buscar por rótulo ou caminho…"
        filters={[
          { name: "portal", label: "Portal", options: portals.map((p) => ({ value: p.key, label: p.value })) },
          { name: "is_active", label: "Status", options: [{ value: "true", label: "Visíveis" }, { value: "false", label: "Ocultos" }] },
        ]}
      />
      {!canReorder && page.results.length > 0 && (
        <Alert className="mb-4"><AlertDescription>Para reordenar, limpe a busca e os filtros de status.</AlertDescription></Alert>
      )}
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "ordem", title: "Ordem", className: "w-28", render: (m) => (
            <span className="inline-flex items-center gap-2">
              <span className="w-5 text-right tabular-nums text-muted-foreground">{m.sort_order + 1}</span>
              {canReorder && <ReorderButtons ids={ids} index={ids.indexOf(m.id)} />}
            </span>
          ) },
          { key: "label", title: "Rótulo", render: (m) => <Link href={`/menus/${m.id}`} className="font-medium hover:underline">{m.label}</Link> },
          { key: "path", title: "Caminho", render: (m) => <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{m.path}</code> },
          { key: "portal_name", title: "Portal" },
          { key: "is_active", title: "Status", render: (m) => <StatusBadge active={m.is_active} labels={["Visível", "Oculto"]} /> },
        ]}
        actions={(m) => (
          <RowActions id={m.id} editHref={`/menus/${m.id}`} resource="portal-menu-items" label={`o item ${m.label}`} revalidate={["/menus"]} canEdit={hasPermission(session, "portal_menu_item", "update")} canDelete={hasPermission(session, "portal_menu_item", "delete")} />
        )}
        empty={{ title: "Este portal ainda não tem itens de menu", description: "Crie os itens ou rode `python manage.py seed_menus` na API para o menu padrão." }}
      />
      <PaginationBar page={page} />
    </>
  );
}
