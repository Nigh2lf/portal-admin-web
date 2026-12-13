import { PaginationBar } from "@/components/data/pagination-bar";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { PeriodFilter } from "@/features/shared/period-filter";
import { advertiserSelectFilter } from "@/features/shared/filters";
import { RefreshWhileRunning } from "@/features/imports/refresh-while-running";
import { RunsTable } from "@/features/imports/runs-table";
import {
  RUN_STATUS_LABEL,
  type ImportListItem,
} from "@/features/imports/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Execuções avulsas" };

const RUN_FILTERS = [
  "advertiser",
  "status",
  "report_email_sent",
  "started_at__gte",
  "started_at__lte",
];

/** Execuções sem lote: histórico do sistema antigo e importações de um anunciante pelo comando. */
export default async function StandaloneRunsPage({
  searchParams,
}: PageProps<"/importacoes/avulsas">) {
  const session = await requirePermission("xml_import_run");
  const params = {
    ...listParamsFrom(await searchParams, RUN_FILTERS, {
      ordering: "-started_at",
    }),
    batch__isnull: "true",
  };
  const [page, advertiserFilter] = await Promise.all([
    resource.list<ImportListItem>("xml-import-runs", params),
    advertiserSelectFilter(),
  ]);

  return (
    <>
      <PageHeader
        title="Execuções avulsas"
        description="Importações que não pertencem a um lote: o histórico do sistema antigo e as rodadas de um anunciante pelo comando no servidor."
        crumbs={[
          { label: "Importações XML", href: "/importacoes" },
          { label: "Execuções avulsas" },
        ]}
      />
      <RefreshWhileRunning
        active={page.results.some((r) => r.status === "RUNNING")}
      />
      <Toolbar
        placeholder="Buscar por anunciante…"
        filters={[
          advertiserFilter,
          {
            name: "status",
            label: "Status",
            options: Object.entries(RUN_STATUS_LABEL).map(([value, label]) => ({
              value,
              label,
            })),
          },
          {
            name: "report_email_sent",
            label: "Relatório",
            options: [
              { value: "true", label: "E-mail enviado" },
              { value: "false", label: "E-mail não enviado" },
            ],
          },
        ]}
      >
        <PeriodFilter field="started_at" />
      </Toolbar>
      <RunsTable
        runs={page.results}
        ordering={params.ordering as string}
        canDelete={hasPermission(session, "xml_import_run", "delete")}
        revalidatePath="/importacoes/avulsas"
        empty={{
          title: "Nenhuma execução avulsa",
          description: "As importações feitas em lote ficam em Importações XML.",
        }}
      />
      <PaginationBar page={page} />
    </>
  );
}
