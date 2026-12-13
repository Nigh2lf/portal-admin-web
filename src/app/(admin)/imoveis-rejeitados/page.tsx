import Link from "next/link";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import type { RejectedPropertyListItem } from "@/features/rejected-properties/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import type { LookupOption } from "@/lib/api/types";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Imóveis rejeitados" };

export default async function RejectedPropertiesPage({ searchParams }: PageProps<"/imoveis-rejeitados">) {
  const session = await requirePermission("rejected_property");
  const params = listParamsFrom(await searchParams, ["advertiser"], { ordering: "-created_at" });
  const [page, advertisers] = await Promise.all([
    resource.list<RejectedPropertyListItem>("rejected-properties", params),
    resource.lookup("advertisers").catch(() => [] as LookupOption[]),
  ]);

  return (
    <>
      <PageHeader
        title="Imóveis rejeitados"
        description="Referências barradas na moderação; a importação XML pula estes códigos."
        crumbs={[{ label: "Imóveis rejeitados" }]}
        actions={
          hasPermission(session, "rejected_property", "create") && (
            <Button asChild>
              <Link href="/imoveis-rejeitados/novo"><Plus data-icon="inline-start" /> Nova rejeição</Link>
            </Button>
          )
        }
      />
      <Toolbar
        placeholder="Buscar por referência, motivo ou anunciante…"
        filters={[{ name: "advertiser", label: "Anunciante", options: advertisers.map((a) => ({ value: a.key, label: a.value })) }]}
      />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "property_reference_code", title: "Referência", sortable: "property_reference_code", render: (r) => <Link href={`/imoveis-rejeitados/${r.id}`} className="font-mono text-xs font-medium hover:underline">{r.property_reference_code}</Link> },
          { key: "advertiser_name", title: "Anunciante", sortable: "advertiser__name" },
          { key: "reason", title: "Motivo", render: (r) => r.reason || <span className="text-muted-foreground">—</span> },
          { key: "created_at", title: "Rejeitado em", sortable: "created_at", render: (r) => formatDate(r.created_at, true) },
        ]}
        actions={(r) => (
          <RowActions
            id={r.id}
            editHref={`/imoveis-rejeitados/${r.id}`}
            resource="rejected-properties"
            label={`a rejeição da referência ${r.property_reference_code}`}
            revalidate={["/imoveis-rejeitados"]}
            canEdit={hasPermission(session, "rejected_property", "update")}
            canDelete={hasPermission(session, "rejected_property", "delete")}
          />
        )}
        empty={{ title: "Nenhum imóvel rejeitado", description: "Nenhuma referência foi barrada na moderação." }}
      />
      <PaginationBar page={page} />
    </>
  );
}
