import Link from "next/link";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { PeriodFilter } from "@/features/shared/period-filter";
import { PERIOD_FILTERS, advertiserSelectFilter, portalSelectFilter } from "@/features/shared/filters";
import { channelLabel, type ContactClick } from "@/features/leads/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Cliques de contato" };

export default async function ContactClicksPage({ searchParams }: PageProps<"/cliques-contato">) {
  await requirePermission("property_contact_click");
  const params = listParamsFrom(await searchParams, ["channel", "advertiser", "portal", ...PERIOD_FILTERS], { ordering: "-created_at" });
  const [page, fAdvertiser, fPortal] = await Promise.all([
    resource.list<ContactClick>("property-contact-clicks", params),
    advertiserSelectFilter(),
    portalSelectFilter(),
  ]);

  return (
    <>
      <PageHeader
        title="Cliques de contato"
        description='Cada clique em "ver telefone" ou no WhatsApp de um anúncio. Contam como lead na estatística do anunciante.'
        crumbs={[{ label: "Cliques de contato" }]}
      />
      <Toolbar
        placeholder="Buscar por referência do imóvel ou IP…"
        filters={[
          { name: "channel", label: "Canal", options: [{ value: "PHONE", label: "Telefone" }, { value: "WHATSAPP", label: "WhatsApp" }] },
          fAdvertiser,
          fPortal,
        ]}
      >
        <PeriodFilter />
      </Toolbar>
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "created_at", title: "Quando", sortable: "created_at", render: (c) => formatDate(c.created_at, true) },
          { key: "channel", title: "Canal", sortable: "channel", render: (c) => <Badge variant="outline">{channelLabel(c.channel)}</Badge> },
          {
            key: "property_reference_code",
            title: "Imóvel",
            render: (c) =>
              c.property ? (
                <Link href={`/imoveis/${c.property}`} className="font-mono text-xs hover:underline">{c.property_reference_code || c.property}</Link>
              ) : (
                <span className="font-mono text-xs">{c.property_reference_code || "Página do anunciante"}</span>
              ),
          },
          { key: "advertiser_name", title: "Anunciante" },
          { key: "portal_name", title: "Portal" },
          { key: "ip_address", title: "IP", render: (c) => <span className="font-mono text-xs">{c.ip_address ?? "—"}</span> },
          { key: "is_mobile", title: "Dispositivo", render: (c) => (c.is_mobile ? "Celular" : "Computador") },
        ]}
        empty={{ title: "Nenhum clique registrado", description: "Os cliques são gravados pelo site quando o visitante pede o telefone ou abre o WhatsApp." }}
      />
      <PaginationBar page={page} />
    </>
  );
}
