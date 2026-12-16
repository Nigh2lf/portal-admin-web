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
import { cn } from "@/lib/utils";
import type { UserListItem } from "@/features/users/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Usuários" };

function BucketTabs({ active }: { active: "staff" | "clients" }) {
  const tabs = [
    { key: "staff" as const, label: "Usuários", href: "/usuarios" },
    { key: "clients" as const, label: "Clientes", href: "/usuarios?bucket=clients" },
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

export default async function UsersPage({ searchParams }: PageProps<"/usuarios">) {
  const session = await requirePermission("user");
  const sp = await searchParams;
  const bucket = sp.bucket === "clients" ? "clients" : "staff";
  const params = listParamsFrom(sp, ["bucket"], { ordering: "-created_at" });
  const page = await resource.list<UserListItem>("users", params);

  return (
    <>
      <PageHeader
        title={bucket === "clients" ? "Clientes" : "Usuários"}
        description={
          bucket === "clients"
            ? "Logins de anunciantes (perfil Anunciante). Cadastro e dados completos ficam em Anunciantes."
            : "Contas que acessam o painel administrativo."
        }
        crumbs={[{ label: "Usuários", href: "/usuarios" }, ...(bucket === "clients" ? [{ label: "Clientes" }] : [])]}
        actions={
          bucket === "staff" &&
          hasPermission(session, "user", "create") && (
            <Button asChild>
              <Link href="/usuarios/novo"><Plus data-icon="inline-start" /> Novo usuário</Link>
            </Button>
          )
        }
      />
      <BucketTabs active={bucket} />
      <Toolbar placeholder="Buscar por nome ou e-mail…" />
      {bucket === "clients" ? (
        <DataTable
          rows={page.results}
          currentOrdering={params.ordering as string}
          columns={[
            { key: "name", title: "Nome", sortable: "name", render: (u) => u.name || "—" },
            { key: "email", title: "E-mail", sortable: "email" },
            { key: "is_active", title: "Status", render: (u) => <StatusBadge active={u.is_active} /> },
            { key: "created_at", title: "Criado em", sortable: "created_at", render: (u) => formatDate(u.created_at) },
          ]}
          actions={(u) =>
            u.advertiser_id && (
              <Button asChild variant="ghost" size="sm">
                <Link href={`/anunciantes/${u.advertiser_id}`}>Ver anunciante</Link>
              </Button>
            )
          }
          empty={{ title: "Nenhum cliente encontrado" }}
        />
      ) : (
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
      )}
      <PaginationBar page={page} />
    </>
  );
}
