import Link from "next/link";
import { DataTable } from "@/components/data/data-table";
import { RowActions } from "@/components/data/row-actions";
import { StatusBadge } from "@/components/data/status-badge";
import { ViewAction } from "@/features/shared/view-action";
import { formatDate, formatNumber } from "@/lib/utils/format";
import { formatDuration } from "./format";
import { RunStatusBadge } from "./status-badges";
import type { ImportListItem } from "./types";

interface Props {
  runs: ImportListItem[];
  ordering?: string;
  canDelete: boolean;
  /** Página que a exclusão de uma execução revalida. */
  revalidatePath: string;
  empty: { title: string; description?: string };
}

/** Execuções da importação, uma por anunciante, com link para o detalhe e os erros de cada imóvel. */
export function RunsTable({
  runs,
  ordering,
  canDelete,
  revalidatePath,
  empty,
}: Props) {
  return (
    <DataTable
      rows={runs}
      currentOrdering={ordering}
      columns={[
        {
          key: "advertiser_name",
          title: "Anunciante",
          sortable: "advertiser__name",
          render: (r) => (
            <div className="flex max-w-md flex-col gap-0.5">
              <Link
                href={`/importacoes/${r.id}`}
                className="font-medium hover:underline"
              >
                {r.advertiser_name}
              </Link>
              {r.error_message && (
                <span
                  className="truncate text-xs text-muted-foreground"
                  title={r.error_message}
                >
                  {r.error_message}
                </span>
              )}
            </div>
          ),
        },
        {
          key: "status",
          title: "Status",
          render: (r) => <RunStatusBadge status={r.status} />,
        },
        {
          key: "started_at",
          title: "Início",
          sortable: "started_at",
          className: "whitespace-nowrap",
          render: (r) => formatDate(r.started_at, true),
        },
        {
          key: "duration",
          title: "Duração",
          className: "whitespace-nowrap",
          render: (r) =>
            r.status === "SKIPPED" || r.status === "CANCELLED"
              ? "—"
              : formatDuration(r.started_at, r.finished_at),
        },
        {
          key: "total_properties",
          title: "Imóveis",
          sortable: "total_properties",
          className: "text-right tabular-nums",
          render: (r) => formatNumber(r.total_properties),
        },
        {
          key: "valid_properties",
          title: "Válidos",
          sortable: "valid_properties",
          className: "text-right tabular-nums",
          render: (r) => (
            <span className="text-success">
              {formatNumber(r.valid_properties)}
            </span>
          ),
        },
        {
          key: "invalid_properties",
          title: "Inválidos",
          sortable: "invalid_properties",
          className: "text-right tabular-nums",
          render: (r) => (
            <span
              className={
                r.invalid_properties > 0 ? "font-medium text-destructive" : ""
              }
            >
              {formatNumber(r.invalid_properties)}
            </span>
          ),
        },
        {
          key: "report_email_sent",
          title: "Relatório",
          render: (r) => (
            <StatusBadge
              active={r.report_email_sent}
              labels={["Enviado", "Não enviado"]}
            />
          ),
        },
      ]}
      actions={(r) => (
        <RowActions
          id={r.id}
          resource="xml-import-runs"
          label={`a importação de ${r.advertiser_name} em ${formatDate(r.started_at, true)}`}
          revalidate={[revalidatePath]}
          canDelete={canDelete}
          extras={<ViewAction href={`/importacoes/${r.id}`} />}
        />
      )}
      empty={empty}
    />
  );
}
