import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { DeleteButton } from "@/features/shared/delete-button";
import { DetailList, DetailSection } from "@/features/shared/detail";
import { TaskStatusBadge } from "@/features/task-runs/task-status";
import { TASK_STATUS, type TaskRunDetail } from "@/features/task-runs/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Tarefa agendada" };

export default async function TaskRunPage({ params }: PageProps<"/tarefas/[id]">) {
  const session = await requirePermission("scheduled_task_run");
  const { id } = await params;
  const t = await resource.get<TaskRunDetail>("scheduled-task-runs", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!t) notFound();

  return (
    <>
      <PageHeader
        title={t.name}
        description={`${TASK_STATUS[t.status] ?? t.status} · iniciada em ${formatDate(t.started_at, true)}`}
        crumbs={[{ label: "Tarefas agendadas", href: "/tarefas" }, { label: "Detalhe" }]}
        actions={hasPermission(session, "scheduled_task_run", "delete") && <DeleteButton resource="scheduled-task-runs" id={t.id} label={`a execução de "${t.name}"`} backHref="/tarefas" />}
      />
      <div className="flex max-w-4xl flex-col gap-6">
        <DetailSection title="Execução">
          <DetailList
            items={[
              { label: "Tarefa", value: <span className="font-mono">{t.name}</span> },
              { label: "Status", value: <TaskStatusBadge status={t.status} /> },
              { label: "Início", value: formatDate(t.started_at, true) },
              { label: "Término", value: t.finished_at ? formatDate(t.finished_at, true) : "Em andamento" },
            ]}
          />
        </DetailSection>

        <DetailSection title="Detalhes" description="Saída registrada pelo job.">
          {t.details ? (
            <pre className="max-h-[32rem] overflow-auto rounded-lg bg-muted p-3 text-xs leading-relaxed whitespace-pre-wrap break-words">{t.details}</pre>
          ) : (
            <p className="text-sm text-muted-foreground">Sem detalhes registrados.</p>
          )}
        </DetailSection>

        <DetailSection title="Dados técnicos">
          <DetailList
            items={[
              { label: "ID legado", value: t.legacy_id },
              { label: "Registrada em", value: formatDate(t.created_at, true) },
              { label: "Atualizada em", value: formatDate(t.updated_at, true) },
            ]}
          />
        </DetailSection>
      </div>
    </>
  );
}
