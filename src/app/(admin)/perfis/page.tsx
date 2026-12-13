import Link from "next/link";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { StatusBadge } from "@/components/data/status-badge";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import type { ProfileListItem } from "@/features/profiles/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Perfis de acesso" };

export default async function ProfilesPage({ searchParams }: PageProps<"/perfis">) {
  const session = await requirePermission("profile");
  const params = listParamsFrom(await searchParams, [], { ordering: "name" });
  const page = await resource.list<ProfileListItem>("profiles", params);

  return (
    <>
      <PageHeader
        title="Perfis de acesso"
        description="Cada perfil agrupa permissões de ver, criar, editar e excluir por tela."
        crumbs={[{ label: "Perfis de acesso" }]}
        actions={hasPermission(session, "profile", "create") && (
          <Button asChild><Link href="/perfis/novo"><Plus data-icon="inline-start" /> Novo perfil</Link></Button>
        )}
      />
      <Toolbar placeholder="Buscar perfil…" />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "name", title: "Nome", sortable: "name", render: (p) => <Link href={`/perfis/${p.id}`} className="font-medium hover:underline">{p.name}</Link> },
          { key: "is_active", title: "Status", render: (p) => <StatusBadge active={p.is_active} /> },
          { key: "created_at", title: "Criado em", sortable: "created_at", render: (p) => formatDate(p.created_at) },
        ]}
        actions={(p) => (
          <RowActions id={p.id} editHref={`/perfis/${p.id}`} resource="profiles" label={`o perfil ${p.name}`} revalidate={["/perfis"]} canEdit={hasPermission(session, "profile", "update")} canDelete={hasPermission(session, "profile", "delete")} />
        )}
        empty={{ title: "Nenhum perfil cadastrado" }}
      />
      <PaginationBar page={page} />
    </>
  );
}
