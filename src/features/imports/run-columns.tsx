import Link from "next/link";
import type { ClientColumn } from "@/components/data/client-data-table";
import { RowActions } from "@/components/data/row-actions";
import { StatusBadge } from "@/components/data/status-badge";
import { ViewAction } from "@/features/shared/view-action";
import { formatDate, formatNumber } from "@/lib/utils/format";
import { formatDuration } from "./format";
import { RunStatusBadge } from "./status-badges";
import { RUN_STATUS_LABEL, type ImportListItem } from "./types";

const NOT_RUN = new Set(["SKIPPED", "CANCELLED"]);

/** Duração em milissegundos para ordenar; sem execução, vazio; em andamento, até agora. */
function durationMs(r: ImportListItem) {
  if (NOT_RUN.has(r.status) || !r.started_at) return null;
  const end = r.finished_at ? new Date(r.finished_at).getTime() : Date.now();
  return end - new Date(r.started_at).getTime();
}

/**
 * Colunas das execuções da importação, uma por anunciante. `sortable` é o campo do
 * `?ordering=` da API (tabela paginada); `sortValue`, a ordenação no navegador (lote).
 */
export const RUN_COLUMNS: ClientColumn<ImportListItem>[] = [
  {
    key: "advertiser_name",
    title: "Anunciante",
    sortable: "advertiser__name",
    sortValue: (r) => r.advertiser_name,
    render: (r) => (
      <div className="flex max-w-md flex-col gap-0.5">
        <Link href={`/importacoes/${r.id}`} className="font-medium hover:underline">
          {r.advertiser_name}
        </Link>
        {r.error_message && (
          <span className="truncate text-xs text-muted-foreground" title={r.error_message}>
            {r.error_message}
          </span>
        )}
      </div>
    ),
  },
  {
    key: "status",
    title: "Status",
    sortValue: (r) => RUN_STATUS_LABEL[r.status] ?? r.status,
    render: (r) => <RunStatusBadge status={r.status} />,
  },
  {
    key: "started_at",
    title: "Início",
    sortable: "started_at",
    sortValue: (r) => (r.started_at ? new Date(r.started_at).getTime() : null),
    className: "whitespace-nowrap",
    render: (r) => formatDate(r.started_at, true),
  },
  {
    key: "duration",
    title: "Duração",
    sortValue: durationMs,
    className: "whitespace-nowrap",
    render: (r) => (NOT_RUN.has(r.status) ? "—" : formatDuration(r.started_at, r.finished_at)),
  },
  {
    key: "total_properties",
    title: "Imóveis",
    sortable: "total_properties",
    sortValue: (r) => r.total_properties,
    className: "text-right tabular-nums",
    render: (r) => formatNumber(r.total_properties),
  },
  {
    key: "valid_properties",
    title: "Válidos",
    sortable: "valid_properties",
    sortValue: (r) => r.valid_properties,
    className: "text-right tabular-nums",
    render: (r) => <span className="text-success">{formatNumber(r.valid_properties)}</span>,
  },
  {
    key: "invalid_properties",
    title: "Inválidos",
    sortable: "invalid_properties",
    sortValue: (r) => r.invalid_properties,
    className: "text-right tabular-nums",
    render: (r) => (
      <span className={r.invalid_properties > 0 ? "font-medium text-destructive" : ""}>
        {formatNumber(r.invalid_properties)}
      </span>
    ),
  },
  {
    key: "report_email_sent",
    title: "Relatório",
    sortValue: (r) => (r.report_email_sent ? 1 : 0),
    render: (r) => <StatusBadge active={r.report_email_sent} labels={["Enviado", "Não enviado"]} />,
  },
];

/** Menu de ações de uma execução: ver o detalhe e, com permissão, excluir. */
export function runActions(r: ImportListItem, canDelete: boolean, revalidatePath: string) {
  return (
    <RowActions
      id={r.id}
      resource="xml-import-runs"
      label={`a importação de ${r.advertiser_name} em ${formatDate(r.started_at, true)}`}
      revalidate={[revalidatePath]}
      canDelete={canDelete}
      extras={<ViewAction href={`/importacoes/${r.id}`} />}
    />
  );
}
