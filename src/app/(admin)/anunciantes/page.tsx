import Link from "next/link";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { StatusBadge } from "@/components/data/status-badge";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TYPE_LABEL, ADVERTISER_TYPES, type AdvertiserListItem } from "@/features/advertisers/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import type { LookupOption } from "@/lib/api/types";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Anunciantes" };

const FILTERS = ["portal", "plan", "type", "is_published"];

export default async function AdvertisersPage({ searchParams }: PageProps<"/anunciantes">) {
  const session = await requirePermission("advertiser");
  const params = listParamsFrom(await searchParams, FILTERS, { ordering: "name" });
  const [page, portals, plans] = await Promise.all([
    resource.list<AdvertiserListItem>("advertisers", params),
    resource.lookup("portals").catch(() => [] as LookupOption[]),
    resource.lookup("plans").catch(() => [] as LookupOption[]),
  ]);

  return (
    <>
      <PageHeader
        title="Anunciantes"
        description="Proprietários, corretores e imobiliárias que publicam imóveis nos portais."
        crumbs={[{ label: "Anunciantes" }]}
        actions={
          hasPermission(session, "advertiser", "create") && (
            <Button asChild>
              <Link href="/anunciantes/novo"><Plus data-icon="inline-start" /> Novo anunciante</Link>
            </Button>
          )
        }
      />
      <Toolbar
        placeholder="Buscar por nome, e-mail, documento…"
        filters={[
          { name: "portal", label: "Portal", options: portals.map((p) => ({ value: p.key, label: p.value })) },
          { name: "plan", label: "Plano", options: plans.map((p) => ({ value: p.key, label: p.value })) },
          { name: "type", label: "Tipo", options: ADVERTISER_TYPES.map((t) => ({ value: t.value, label: t.label })) },
          { name: "is_published", label: "Publicação", options: [{ value: "true", label: "Publicado" }, { value: "false", label: "Não publicado" }] },
        ]}
      />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "name", title: "Nome", sortable: "name", render: (a) => <Link href={`/anunciantes/${a.id}`} className="font-medium hover:underline">{a.name}</Link> },
          { key: "type", title: "Tipo", sortable: "type", render: (a) => <Badge variant={a.type === "AGENCY" ? "default" : "secondary"}>{TYPE_LABEL[a.type] ?? a.type}</Badge> },
          { key: "email", title: "E-mail", sortable: "email" },
          { key: "plan_name", title: "Plano" },
          { key: "portal_name", title: "Portal" },
          { key: "is_published", title: "Publicação", sortable: "is_published", render: (a) => <StatusBadge active={a.is_published} labels={["Publicado", "Não publicado"]} /> },
          { key: "properties_count", title: "Imóveis", className: "text-right", render: (a) => (a.properties_count ?? "—") },
          { key: "created_at", title: "Criado em", sortable: "created_at", render: (a) => formatDate(a.created_at) },
        ]}
        actions={(a) => (
          <RowActions
            id={a.id}
            editHref={`/anunciantes/${a.id}`}
            resource="advertisers"
            label={`o anunciante ${a.name}`}
            revalidate={["/anunciantes"]}
            canEdit={hasPermission(session, "advertiser", "update")}
            canDelete={hasPermission(session, "advertiser", "delete")}
          />
        )}
        empty={{ title: "Nenhum anunciante encontrado", description: "Cadastre o primeiro anunciante ou ajuste os filtros." }}
      />
      <PaginationBar page={page} />
    </>
  );
}
