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
import type { ContactMessageListItem } from "@/features/leads/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate, formatPhone } from "@/lib/utils/format";

export const metadata = { title: "Contatos do site" };

export default async function ContactMessagesPage({ searchParams }: PageProps<"/contatos">) {
  const session = await requirePermission("contact_message");
  const params = listParamsFrom(await searchParams, ["portal", "deleted", ...PERIOD_FILTERS], { ordering: "-created_at" });
  const [page, fPortal] = await Promise.all([resource.list<ContactMessageListItem>("contact-messages", params), portalSelectFilter()]);

  return (
    <>
      <PageHeader
        title="Contatos do site"
        description='Mensagens enviadas pelo formulário "Fale conosco" dos portais.'
        crumbs={[{ label: "Contatos do site" }]}
      />
      <Toolbar placeholder="Buscar por nome, e-mail, telefone ou assunto…" filters={[fPortal]}>
        <DeletedFilter />
        <PeriodFilter />
      </Toolbar>
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "created_at", title: "Recebido em", sortable: "created_at", render: (c) => formatDate(c.created_at, true) },
          { key: "name", title: "Nome", sortable: "name", render: (c) => <Link href={`/contatos/${c.id}`} className="font-medium hover:underline">{c.name}</Link> },
          {
            key: "contato",
            title: "Contato",
            render: (c) => (
              <div className="flex flex-col text-sm">
                <span>{c.email}</span>
                {c.phone && <span className="text-muted-foreground">{formatPhone(c.phone)}</span>}
              </div>
            ),
          },
          { key: "subject", title: "Assunto", sortable: "subject", render: (c) => c.subject || "—" },
          { key: "portal_name", title: "Portal" },
        ]}
        actions={(c) => (
          <RowActions
            id={c.id}
            resource="contact-messages"
            label={`o contato de ${c.name}`}
            revalidate={["/contatos"]}
            canDelete={params.deleted !== "true" && hasPermission(session, "contact_message", "delete")}
            extras={<ViewAction href={`/contatos/${c.id}`} />}
          />
        )}
        empty={{ title: "Nenhum contato encontrado", description: "Os contatos chegam pelo formulário dos portais públicos." }}
      />
      <PaginationBar page={page} />
    </>
  );
}
