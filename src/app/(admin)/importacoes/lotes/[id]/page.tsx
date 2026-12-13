import { notFound } from "next/navigation";
import { PaginationBar } from "@/components/data/pagination-bar";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { DetailList, DetailSection } from "@/features/shared/detail";
import { RefreshWhileRunning } from "@/features/imports/refresh-while-running";
import { BatchProgress } from "@/features/imports/batch-progress";
import { formatDuration } from "@/features/imports/format";
import { RunsTable } from "@/features/imports/runs-table";
import { StatCard } from "@/features/imports/stat-card";
import { BatchStatusBadge } from "@/features/imports/status-badges";
import {
  ACTIVE_BATCH_STATUSES,
  BATCH_ORIGIN_LABEL,
  RUN_STATUS_LABEL,
  type ImportBatchDetail,
  type ImportListItem,
} from "@/features/imports/types";
import { ApiError, apiFetch } from "@/lib/api/client";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate, formatNumber } from "@/lib/utils/format";

export const metadata = { title: "Importação XML em lote" };

const RUNS_PAGE_SIZE = 50;

export default async function ImportBatchPage({
  params,
  searchParams,
}: PageProps<"/importacoes/lotes/[id]">) {
  const session = await requirePermission("xml_import_run");
  const { id } = await params;
  const batch = await apiFetch<ImportBatchDetail>(
    `/xml-import-runs/batches/${encodeURIComponent(id)}/`,
  ).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!batch) notFound();

  const runParams = {
    ...listParamsFrom(await searchParams, ["status"], {
      ordering: "advertiser__name",
    }),
    batch: batch.id,
    page_size: RUNS_PAGE_SIZE,
  };
  const runs = await resource.list<ImportListItem>(
    "xml-import-runs",
    runParams,
  );
  const active = ACTIVE_BATCH_STATUSES.includes(batch.status);
  const canImport = hasPermission(session, "xml_import_run", "create");
  const startedAt = batch.started_at ?? batch.created_at;
  const scope =
    batch.scope === "ALL"
      ? "Todos os anunciantes com XML ativo"
      : `${formatNumber(batch.total_advertisers)} anunciante(s) escolhido(s)`;

  return (
    <>
      <PageHeader
        title={`Importação de ${formatDate(startedAt, true)}`}
        description={`${BATCH_ORIGIN_LABEL[batch.origin]}${batch.created_by_name ? ` por ${batch.created_by_name}` : ""} · ${scope}`}
        crumbs={[
          { label: "Importações XML", href: "/importacoes" },
          { label: formatDate(startedAt, true) },
        ]}
      />
      <RefreshWhileRunning active={active} />
      <div className="flex flex-col gap-6">
        {active ? (
          <BatchProgress
            initial={batch}
            canCancel={canImport}
            showDetailsLink={false}
          />
        ) : (
          <DetailSection title="Resumo">
            <DetailList
              items={[
                {
                  label: "Status",
                  value: <BatchStatusBadge status={batch.status} />,
                },
                { label: "Origem", value: BATCH_ORIGIN_LABEL[batch.origin] },
                { label: "Anunciantes", value: scope },
                { label: "Solicitado por", value: batch.created_by_name },
                { label: "Início", value: formatDate(startedAt, true) },
                {
                  label: "Término",
                  value: formatDate(batch.finished_at, true),
                },
                {
                  label: "Duração",
                  value: formatDuration(batch.started_at, batch.finished_at),
                },
                ...(batch.deadline_at
                  ? [
                      {
                        label: "Limite da janela",
                        value: formatDate(batch.deadline_at, true),
                      },
                    ]
                  : []),
              ]}
            />
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard
                label="Anunciantes importados"
                value={batch.ok}
                className="text-success"
              />
              <StatCard
                label="Com falha"
                value={batch.failed}
                className={batch.failed > 0 ? "text-destructive" : ""}
              />
              <StatCard label="Não executados" value={batch.skipped} />
              <StatCard label="Cancelados" value={batch.cancelled} />
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <StatCard label="Imóveis nos XML" value={batch.total_properties} />
              <StatCard
                label="Imóveis válidos"
                value={batch.valid_properties}
                className="text-success"
              />
              <StatCard
                label="Imóveis inválidos"
                value={batch.invalid_properties}
                className={
                  batch.invalid_properties > 0 ? "text-destructive" : ""
                }
              />
            </div>
            {batch.error_message && (
              <details className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 text-sm">
                <summary className="cursor-pointer px-3 py-2 font-medium text-destructive">
                  Falhas do lote
                </summary>
                <pre className="max-h-48 overflow-auto border-t px-3 py-2 text-xs whitespace-pre-wrap">
                  {batch.error_message}
                </pre>
              </details>
            )}
          </DetailSection>
        )}

        <section className="flex flex-col">
          <header className="mb-3">
            <h2 className="font-semibold">Anunciantes</h2>
            <p className="text-sm text-muted-foreground">
              Como foi a importação de cada anunciante neste lote. Abra um
              anunciante para ver os erros de cada imóvel.
            </p>
          </header>
          <Toolbar
            placeholder="Buscar anunciante…"
            filters={[
              {
                name: "status",
                label: "Status",
                options: Object.entries(RUN_STATUS_LABEL).map(
                  ([value, label]) => ({ value, label }),
                ),
              },
            ]}
          />
          <RunsTable
            runs={runs.results}
            ordering={runParams.ordering as string}
            canDelete={hasPermission(session, "xml_import_run", "delete")}
            revalidatePath={`/importacoes/lotes/${batch.id}`}
            empty={{
              title: active
                ? "Nenhum anunciante processado ainda"
                : "Nenhum anunciante encontrado",
              description: active
                ? "Os anunciantes aparecem aqui conforme o lote avança."
                : "Ajuste a busca ou o filtro de status.",
            }}
          />
          <PaginationBar page={runs} />
        </section>
      </div>
    </>
  );
}
