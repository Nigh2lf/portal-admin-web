import Link from "next/link";
import { CloudDownload, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { ViewAction } from "@/features/shared/view-action";
import { PeriodFilter } from "@/features/shared/period-filter";
import { advertiserSelectFilter } from "@/features/shared/filters";
import { RefreshWhileRunning } from "@/features/imports/refresh-while-running";
import { BatchProgress } from "@/features/imports/batch-progress";
import { formatDuration } from "@/features/imports/format";
import { BatchStatusBadge } from "@/features/imports/status-badges";
import {
  ACTIVE_BATCH_STATUSES,
  BATCH_ORIGIN_LABEL,
  BATCH_STATUS_LABEL,
  type ImportBatch,
  type ImportBatchDetail,
} from "@/features/imports/types";
import { apiFetch } from "@/lib/api/client";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate, formatNumber } from "@/lib/utils/format";

export const metadata = { title: "Importações XML" };

const BATCH_FILTERS = [
  "advertiser",
  "status",
  "origin",
  "created_at__gte",
  "created_at__lte",
];

function batchSource(b: ImportBatch) {
  const who = b.created_by_name ? ` por ${b.created_by_name}` : "";
  const scope =
    b.scope === "ALL"
      ? "todos os anunciantes"
      : `${formatNumber(b.total_advertisers)} escolhido(s)`;
  return `${BATCH_ORIGIN_LABEL[b.origin]}${who} · ${scope}`;
}

/** Contadores de anunciantes que não deram certo, só os diferentes de zero. */
function advertiserProblems(b: ImportBatch) {
  return (
    [
      [b.failed, "com falha", "text-destructive"],
      [b.skipped, "não executado(s)", ""],
      [b.cancelled, "cancelado(s)", ""],
    ] as Array<[number, string, string]>
  ).filter(([n]) => n > 0);
}

export default async function ImportBatchesPage({
  searchParams,
}: PageProps<"/importacoes">) {
  const session = await requirePermission("xml_import_run");
  const params = listParamsFrom(await searchParams, BATCH_FILTERS, {
    ordering: "-created_at",
  });
  const canImport = hasPermission(session, "xml_import_run", "create");
  const [page, advertiserFilter, activeBatch] = await Promise.all([
    resource.list<ImportBatch>("xml-import-runs/batches", params),
    advertiserSelectFilter(),
    apiFetch<ImportBatchDetail | null>(
      "/xml-import-runs/batches/active/",
    ).catch(() => null),
  ]);

  return (
    <>
      <PageHeader
        title="Importações XML"
        description="Cada importação roda os anunciantes em lote; abra uma para ver como foi cada anunciante. Roda sozinha toda noite, das 1h às 3h."
        crumbs={[{ label: "Importações XML" }]}
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/importacoes/avulsas">
                <History data-icon="inline-start" /> Execuções avulsas
              </Link>
            </Button>
            {canImport && (
              <Button asChild>
                <Link href="/importacoes/importar">
                  <CloudDownload data-icon="inline-start" /> Importar agora
                </Link>
              </Button>
            )}
          </>
        }
      />
      <div className="mb-6">
        <BatchProgress initial={activeBatch} canCancel={canImport} />
      </div>
      <RefreshWhileRunning
        active={
          !activeBatch &&
          page.results.some((b) => ACTIVE_BATCH_STATUSES.includes(b.status))
        }
      />
      <Toolbar
        placeholder="Buscar por anunciante…"
        filters={[
          advertiserFilter,
          {
            name: "status",
            label: "Status",
            options: Object.entries(BATCH_STATUS_LABEL).map(
              ([value, label]) => ({ value, label }),
            ),
          },
          {
            name: "origin",
            label: "Origem",
            options: Object.entries(BATCH_ORIGIN_LABEL).map(
              ([value, label]) => ({ value, label }),
            ),
          },
        ]}
      >
        <PeriodFilter field="created_at" />
      </Toolbar>
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          {
            key: "created_at",
            title: "Importação",
            sortable: "created_at",
            render: (b) => (
              <div className="flex flex-col gap-0.5">
                <Link
                  href={`/importacoes/lotes/${b.id}`}
                  className="font-medium whitespace-nowrap hover:underline"
                >
                  {formatDate(b.started_at ?? b.created_at, true)}
                </Link>
                <span className="text-xs text-muted-foreground">
                  {batchSource(b)}
                </span>
              </div>
            ),
          },
          {
            key: "status",
            title: "Status",
            render: (b) => (
              <span title={b.error_message || undefined}>
                <BatchStatusBadge status={b.status} />
              </span>
            ),
          },
          {
            key: "advertisers",
            title: "Anunciantes",
            sortable: "total_advertisers",
            render: (b) => (
              <div className="flex flex-col gap-0.5">
                <span className="tabular-nums">
                  {formatNumber(b.ok)} de{" "}
                  {formatNumber(b.total_advertisers)} importados
                </span>
                {advertiserProblems(b).length > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {advertiserProblems(b).map(([n, label, color], index) => (
                      <span key={label}>
                        {index > 0 && " · "}
                        <span className={color}>
                          {formatNumber(n)} {label}
                        </span>
                      </span>
                    ))}
                  </span>
                )}
              </div>
            ),
          },
          {
            key: "duration",
            title: "Duração",
            className: "whitespace-nowrap",
            render: (b) => formatDuration(b.started_at, b.finished_at),
          },
          {
            key: "total_properties",
            title: "Imóveis",
            className: "text-right tabular-nums",
            render: (b) => formatNumber(b.total_properties),
          },
          {
            key: "valid_properties",
            title: "Válidos",
            className: "text-right tabular-nums",
            render: (b) => (
              <span className="text-success">
                {formatNumber(b.valid_properties)}
              </span>
            ),
          },
          {
            key: "invalid_properties",
            title: "Inválidos",
            className: "text-right tabular-nums",
            render: (b) => (
              <span
                className={
                  b.invalid_properties > 0 ? "font-medium text-destructive" : ""
                }
              >
                {formatNumber(b.invalid_properties)}
              </span>
            ),
          },
        ]}
        actions={(b) => (
          <RowActions
            id={b.id}
            canDelete={false}
            extras={<ViewAction href={`/importacoes/lotes/${b.id}`} />}
          />
        )}
        empty={{
          title: "Nenhuma importação em lote",
          description:
            "Os lotes são criados pela importação noturna e pelo botão Importar agora. Execuções antigas, de antes dos lotes, ficam em Execuções avulsas.",
        }}
      />
      <PaginationBar page={page} />
    </>
  );
}
