import Link from "next/link";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { StateListItem } from "@/features/states/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Estados" };

export default async function StatesPage({ searchParams }: PageProps<"/estados">) {
  const session = await requirePermission("state");
  const params = listParamsFrom(await searchParams, [], { ordering: "code" });
  const page = await resource.list<StateListItem>("states", params);
  const newButton = hasPermission(session, "state", "create") ? (
    <Button asChild>
      <Link href="/estados/novo"><Plus data-icon="inline-start" /> Novo estado</Link>
    </Button>
  ) : undefined;

  return (
    <>
      <PageHeader title="Estados" description="Unidades federativas usadas no cadastro de cidades." crumbs={[{ label: "Estados" }]} actions={newButton} />
      <Toolbar placeholder="Buscar por sigla ou nome…" />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "code", title: "UF", sortable: "code", className: "w-20", render: (e) => <Badge variant="secondary" className="font-mono">{e.code}</Badge> },
          { key: "name", title: "Nome", sortable: "name", render: (e) => <Link href={`/estados/${e.id}`} className="font-medium hover:underline">{e.name}</Link> },
          { key: "created_at", title: "Criado em", sortable: "created_at", render: (e) => formatDate(e.created_at) },
        ]}
        actions={(e) => (
          <RowActions
            id={e.id}
            editHref={`/estados/${e.id}`}
            resource="states"
            label={`o estado ${e.name}`}
            revalidate={["/estados"]}
            canEdit={hasPermission(session, "state", "update")}
            canDelete={hasPermission(session, "state", "delete")}
          />
        )}
        empty={{ title: "Nenhum estado encontrado", description: "Cadastre os estados antes de criar cidades.", action: newButton }}
      />
      <PaginationBar page={page} />
    </>
  );
}
