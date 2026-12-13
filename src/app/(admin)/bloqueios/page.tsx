import Link from "next/link";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { StatusBadge } from "@/components/data/status-badge";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import type { BlockedSenderListItem } from "@/features/blocked-senders/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Remetentes bloqueados" };

export default async function BlockedSendersPage({ searchParams }: PageProps<"/bloqueios">) {
  const session = await requirePermission("blocked_sender");
  const params = listParamsFrom(await searchParams, ["is_active"], { ordering: "-created_at" });
  const page = await resource.list<BlockedSenderListItem>("blocked-senders", params);

  return (
    <>
      <PageHeader
        title="Remetentes bloqueados"
        description="E-mails e IPs impedidos de enviar formulários nos portais (antispam)."
        crumbs={[{ label: "Remetentes bloqueados" }]}
        actions={
          hasPermission(session, "blocked_sender", "create") && (
            <Button asChild>
              <Link href="/bloqueios/novo"><Plus data-icon="inline-start" /> Novo bloqueio</Link>
            </Button>
          )
        }
      />
      <Toolbar
        placeholder="Buscar por e-mail, IP ou motivo…"
        filters={[{ name: "is_active", label: "Status", options: [{ value: "true", label: "Ativos" }, { value: "false", label: "Inativos" }] }]}
      />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "email", title: "E-mail", sortable: "email", render: (b) => <Link href={`/bloqueios/${b.id}`} className="font-medium hover:underline">{b.email || "—"}</Link> },
          { key: "ip_address", title: "IP", sortable: "ip_address", render: (b) => (b.ip_address ? <span className="font-mono text-xs">{b.ip_address}</span> : "—") },
          { key: "reason", title: "Motivo", render: (b) => b.reason || "—" },
          { key: "is_active", title: "Status", sortable: "is_active", render: (b) => <StatusBadge active={b.is_active} /> },
          { key: "created_at", title: "Criado em", sortable: "created_at", render: (b) => formatDate(b.created_at) },
        ]}
        actions={(b) => (
          <RowActions
            id={b.id}
            editHref={`/bloqueios/${b.id}`}
            resource="blocked-senders"
            label={`o bloqueio de ${b.email || b.ip_address}`}
            revalidate={["/bloqueios"]}
            canEdit={hasPermission(session, "blocked_sender", "update")}
            canDelete={hasPermission(session, "blocked_sender", "delete")}
          />
        )}
        empty={{ title: "Nenhum remetente bloqueado" }}
      />
      <PaginationBar page={page} />
    </>
  );
}
