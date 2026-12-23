import Link from "next/link";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { ViewAction } from "@/features/shared/view-action";
import { PeriodFilter } from "@/features/shared/period-filter";
import { DeletedFilter } from "@/features/leads/deleted-filter";
import { PERIOD_FILTERS, advertiserSelectFilter, portalSelectFilter } from "@/features/shared/filters";
import type { InquiryListItem } from "@/features/leads/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate, formatPhone } from "@/lib/utils/format";

export const metadata = { title: "Mensagens de imóveis" };

export default async function InquiriesPage({ searchParams }: PageProps<"/mensagens">) {
  const session = await requirePermission("property_inquiry");
  const params = listParamsFrom(await searchParams, ["advertiser", "portal", "deleted", ...PERIOD_FILTERS], { ordering: "-created_at" });
  const [page, fAdvertiser, fPortal] = await Promise.all([
    resource.list<InquiryListItem>("property-inquiries", params),
    advertiserSelectFilter(),
    portalSelectFilter(),
  ]);

  return (
    <>
      <PageHeader
        title="Mensagens de imóveis"
        description='Leads enviados pelo formulário "Fale com o anunciante" dos portais.'
        crumbs={[{ label: "Mensagens de imóveis" }]}
      />
      <Toolbar placeholder="Buscar por nome, e-mail, telefone ou referência…" filters={[fAdvertiser, fPortal]}>
        <DeletedFilter />
        <PeriodFilter />
      </Toolbar>
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "created_at", title: "Recebida em", sortable: "created_at", render: (m) => formatDate(m.created_at, true) },
          { key: "name", title: "Nome", sortable: "name", render: (m) => <Link href={`/mensagens/${m.id}`} className="font-medium hover:underline">{m.name}</Link> },
          {
            key: "contato",
            title: "Contato",
            render: (m) => (
              <div className="flex flex-col text-sm">
                <span>{m.email}</span>
                {m.phone && <span className="text-muted-foreground">{formatPhone(m.phone)}</span>}
              </div>
            ),
          },
          {
            key: "property_reference_code",
            title: "Imóvel",
            render: (m) =>
              m.property ? (
                <Link href={`/imoveis/${m.property}`} className="font-mono text-xs hover:underline">{m.property_reference_code || m.property}</Link>
              ) : (
                <span className="font-mono text-xs">{m.property_reference_code || "—"}</span>
              ),
          },
          { key: "advertiser_name", title: "Anunciante" },
          { key: "portal_name", title: "Portal" },
        ]}
        actions={(m) => (
          <RowActions
            id={m.id}
            resource="property-inquiries"
            label={`a mensagem de ${m.name}`}
            revalidate={["/mensagens"]}
            canDelete={params.deleted !== "true" && hasPermission(session, "property_inquiry", "delete")}
            extras={<ViewAction href={`/mensagens/${m.id}`} />}
          />
        )}
        empty={{ title: "Nenhuma mensagem encontrada", description: "As mensagens chegam pelos formulários dos portais públicos." }}
      />
      <PaginationBar page={page} />
    </>
  );
}
