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
import type { UserListItem } from "@/features/users/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Usuários" };

export default async function UsersPage({ searchParams }: PageProps<"/usuarios">) {
  const session = await requirePermission("user");
  const sp = await searchParams;
  // Só quem acessa o admin: sem `bucket`, a API já deixa de fora os logins de anunciante
  // (esses ficam em Anunciantes).
  const params = listParamsFrom(sp, [], { ordering: "-created_at" });
  const page = await resource.list<UserListItem>("users", params);

  return (
    <>
      <PageHeader
        title="Usuários"
        description="Contas que acessam o painel administrativo. O login de cada anunciante fica no cadastro dele, em Anunciantes."
        crumbs={[{ label: "Usuários" }]}
        actions={
          hasPermission(session, "user", "create") && (
            <Button asChild>
              <Link href="/usuarios/novo"><Plus data-icon="inline-start" /> Novo usuário</Link>
            </Button>
          )
        }
      />
      <Toolbar placeholder="Buscar por nome ou e-mail…" />
        <DataTable
          rows={page.results}
          currentOrdering={params.ordering as string}
          columns={[
            { key: "name", title: "Nome", sortable: "name", render: (u) => <Link href={`/usuarios/${u.id}`} className="font-medium hover:underline">{u.name || "—"}</Link> },
            { key: "email", title: "E-mail", sortable: "email" },
            { key: "role", title: "Papel", render: (u) => <Badge variant={u.role === "ADMIN" ? "default" : "secondary"}>{u.role === "ADMIN" ? "Administrador" : "Usuário"}</Badge> },
            { key: "is_active", title: "Status", render: (u) => <StatusBadge active={u.is_active} /> },
            { key: "created_at", title: "Criado em", sortable: "created_at", render: (u) => formatDate(u.created_at) },
          ]}
          actions={(u) => (
            <RowActions
              id={u.id}
              editHref={`/usuarios/${u.id}`}
              resource="users"
              label={`o usuário ${u.email}`}
              revalidate={["/usuarios"]}
              canEdit={hasPermission(session, "user", "update")}
              canDelete={hasPermission(session, "user", "delete") && u.id !== session.user_id}
            />
          )}
          empty={{ title: "Nenhum usuário encontrado" }}
        />
      <PaginationBar page={page} />
    </>
  );
}
