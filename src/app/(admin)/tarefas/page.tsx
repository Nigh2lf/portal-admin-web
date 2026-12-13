import Link from "next/link";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { ViewAction } from "@/features/shared/view-action";
import { PeriodFilter } from "@/features/shared/period-filter";
import { TaskStatusBadge } from "@/features/task-runs/task-status";
import { TASK_STATUS, type TaskRunListItem } from "@/features/task-runs/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Tarefas agendadas" };

export default async function TaskRunsPage({ searchParams }: PageProps<"/tarefas">) {
  const session = await requirePermission("scheduled_task_run");
  const params = listParamsFrom(await searchParams, ["status", "name", "started_at__gte", "started_at__lte"], { ordering: "-started_at" });
  const page = await resource.list<TaskRunListItem>("scheduled-task-runs", params);

  return (
    <>
      <PageHeader
        title="Tarefas agendadas"
        description="Histórico de execução dos jobs do cron (importações, limpezas, envios)."
        crumbs={[{ label: "Tarefas agendadas" }]}
      />
      <Toolbar
        placeholder="Buscar por nome ou detalhes…"
        filters={[{ name: "status", label: "Status", options: Object.entries(TASK_STATUS).map(([value, label]) => ({ value, label })) }]}
      >
        <PeriodFilter field="started_at" />
      </Toolbar>
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "name", title: "Tarefa", sortable: "name", render: (t) => <Link href={`/tarefas/${t.id}`} className="font-medium hover:underline">{t.name}</Link> },
          { key: "status", title: "Status", sortable: "status", render: (t) => <TaskStatusBadge status={t.status} /> },
          { key: "started_at", title: "Início", sortable: "started_at", render: (t) => formatDate(t.started_at, true) },
          { key: "finished_at", title: "Término", sortable: "finished_at", render: (t) => formatDate(t.finished_at, true) },
        ]}
        actions={(t) => (
          <RowActions
            id={t.id}
            resource="scheduled-task-runs"
            label={`a execução de "${t.name}" em ${formatDate(t.started_at, true)}`}
            revalidate={["/tarefas"]}
            canDelete={hasPermission(session, "scheduled_task_run", "delete")}
            extras={<ViewAction href={`/tarefas/${t.id}`} />}
          />
        )}
        empty={{ title: "Nenhuma execução registrada", description: "Os registros são gravados automaticamente pelos jobs agendados." }}
      />
      <PaginationBar page={page} />
    </>
  );
}
