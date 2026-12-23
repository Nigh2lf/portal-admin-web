import Link from "next/link";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { ViewAction } from "@/features/shared/view-action";
import { PeriodFilter } from "@/features/shared/period-filter";
import { DeletedFilter } from "@/features/leads/deleted-filter";
import { PERIOD_FILTERS, portalSelectFilter } from "@/features/shared/filters";
import type { AdvertiserLeadListItem } from "@/features/leads/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate, formatPhone } from "@/lib/utils/format";

export const metadata = { title: "Leads de anunciantes" };

export default async function AdvertiserLeadsPage({ searchParams }: PageProps<"/leads-anunciantes">) {
  const session = await requirePermission("advertiser_lead");
  const params = listParamsFrom(await searchParams, ["portal", "deleted", ...PERIOD_FILTERS], { ordering: "-created_at" });
  const [page, fPortal] = await Promise.all([resource.list<AdvertiserLeadListItem>("advertiser-leads", params), portalSelectFilter()]);

  return (
    <>
      <PageHeader
        title="Leads de anunciantes"
        description='Interessados em anunciar que preencheram a página "Anunciar".'
        crumbs={[{ label: "Leads de anunciantes" }]}
      />
      <Toolbar placeholder="Buscar por nome, empresa, e-mail ou telefone…" filters={[fPortal]}>
        <DeletedFilter />
        <PeriodFilter />
      </Toolbar>
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "created_at", title: "Recebido em", sortable: "created_at", render: (l) => formatDate(l.created_at, true) },
          { key: "name", title: "Nome", sortable: "name", render: (l) => <Link href={`/leads-anunciantes/${l.id}`} className="font-medium hover:underline">{l.name}</Link> },
          { key: "company", title: "Empresa", sortable: "company", render: (l) => l.company || "—" },
          { key: "email", title: "E-mail", sortable: "email" },
          { key: "phone", title: "Telefone", render: (l) => formatPhone(l.phone) || "—" },
          { key: "portal_name", title: "Portal" },
        ]}
        actions={(l) => (
          <RowActions
            id={l.id}
            resource="advertiser-leads"
            label={`o lead de ${l.name}`}
            revalidate={["/leads-anunciantes"]}
            canDelete={params.deleted !== "true" && hasPermission(session, "advertiser_lead", "delete")}
            extras={<ViewAction href={`/leads-anunciantes/${l.id}`} />}
          />
        )}
        empty={{ title: "Nenhum lead encontrado", description: 'Os leads chegam pela página "Anunciar" dos portais públicos.' }}
      />
      <PaginationBar page={page} />
    </>
  );
}
