import Link from "next/link";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { PeriodFilter } from "@/features/shared/period-filter";
import { PERIOD_FILTERS, portalSelectFilter } from "@/features/shared/filters";
import { FORMS, REJECTION_REASONS, type RejectedSubmissionListItem } from "@/features/leads/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Tentativas barradas" };

const options = (map: Record<string, string>) => Object.entries(map).map(([value, label]) => ({ value, label }));

export default async function RejectedSubmissionsPage({ searchParams }: PageProps<"/tentativas-barradas">) {
  await requirePermission("rejected_submission");
  const params = listParamsFrom(await searchParams, ["reason", "form", "portal", ...PERIOD_FILTERS], { ordering: "-created_at" });
  const [page, fPortal] = await Promise.all([resource.list<RejectedSubmissionListItem>("rejected-submissions", params), portalSelectFilter()]);

  return (
    <>
      <PageHeader
        title="Tentativas barradas"
        description="Envios dos formulários públicos que não viraram lead: remetente bloqueado ou reCAPTCHA reprovado."
        crumbs={[{ label: "Tentativas barradas" }]}
      />
      <Toolbar
        placeholder="Buscar por nome, e-mail, telefone ou IP…"
        filters={[
          { name: "reason", label: "Motivo", options: options(REJECTION_REASONS) },
          { name: "form", label: "Formulário", options: options(FORMS) },
          fPortal,
        ]}
      >
        <PeriodFilter />
      </Toolbar>
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "created_at", title: "Quando", sortable: "created_at", render: (t) => <Link href={`/tentativas-barradas/${t.id}`} className="font-medium hover:underline">{formatDate(t.created_at, true)}</Link> },
          { key: "reason", title: "Motivo", sortable: "reason", render: (t) => <Badge variant="outline">{REJECTION_REASONS[t.reason] ?? t.reason}</Badge> },
          { key: "form", title: "Formulário", sortable: "form", render: (t) => FORMS[t.form] ?? t.form },
          {
            key: "email",
            title: "Remetente",
            sortable: "email",
            render: (t) => (
              <div className="flex flex-col text-sm">
                <span>{t.name || "—"}</span>
                <span className="text-muted-foreground">{t.email}</span>
              </div>
            ),
          },
          { key: "ip_address", title: "IP", render: (t) => <span className="font-mono text-xs">{t.ip_address ?? "—"}</span> },
          { key: "recaptcha_score", title: "Score", render: (t) => (t.recaptcha_score === null ? "—" : t.recaptcha_score.toLocaleString("pt-BR", { maximumFractionDigits: 2 })) },
          { key: "portal_name", title: "Portal", render: (t) => t.portal_name ?? "—" },
        ]}
        empty={{ title: "Nenhuma tentativa barrada", description: "Aqui aparecem os envios recusados pelo antispam ou pelo reCAPTCHA." }}
      />
      <PaginationBar page={page} />
    </>
  );
}
