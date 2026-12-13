import Link from "next/link";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { PeriodFilter } from "@/features/shared/period-filter";
import { PERIOD_FILTERS, advertiserSelectFilter, portalSelectFilter } from "@/features/shared/filters";
import { ResendButton } from "@/features/dispatches/resend-button";
import { DeliveryEventBadge, DispatchStatusBadge } from "@/features/dispatches/dispatch-status";
import { DISPATCH_CHANNELS, DISPATCH_STATUS, DISPATCH_KINDS, dispatchOrigin, dispatchKindLabel, type DispatchListItem } from "@/features/dispatches/types";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Disparos" };

const options = (map: Record<string, string>) => Object.entries(map).map(([value, label]) => ({ value, label }));

export default async function DispatchesPage({ searchParams }: PageProps<"/disparos">) {
  const session = await requirePermission("dispatch");
  const params = listParamsFrom(await searchParams, ["status", "channel", "kind", "portal", "advertiser", ...PERIOD_FILTERS], { ordering: "-created_at" });
  const [page, fPortal, fAdvertiser] = await Promise.all([
    resource.list<DispatchListItem>("dispatches", params),
    portalSelectFilter(),
    advertiserSelectFilter(),
  ]);
  const canResend = hasPermission(session, "dispatch", "create");

  return (
    <>
      <PageHeader
        title="Disparos"
        description="Cada e-mail e cada chamada de CRM feitos pelo sistema, com destinatário e resultado. Pendente antigo é envio que se perdeu: reenvie."
        crumbs={[{ label: "Disparos" }]}
      />
      <Toolbar
        placeholder="Buscar por destinatário ou assunto…"
        filters={[
          { name: "status", label: "Status", options: options(DISPATCH_STATUS) },
          { name: "channel", label: "Canal", options: options(DISPATCH_CHANNELS) },
          { name: "kind", label: "Tipo", options: options(DISPATCH_KINDS) },
          fPortal,
          fAdvertiser,
        ]}
      >
        <PeriodFilter />
      </Toolbar>
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          { key: "created_at", title: "Registrado em", sortable: "created_at", render: (d) => formatDate(d.created_at, true) },
          {
            key: "kind",
            title: "Envio",
            sortable: "kind",
            render: (d) => {
              const origin = dispatchOrigin(d);
              return (
                <div className="flex flex-col">
                  <Link href={`/disparos/${d.id}`} className="font-medium hover:underline">{dispatchKindLabel(d.kind)}</Link>
                  {origin &&
                    (origin.href ? (
                      <Link href={origin.href} className="text-xs text-muted-foreground hover:underline">{origin.label}</Link>
                    ) : (
                      <span className="text-xs text-muted-foreground">{origin.label}</span>
                    ))}
                </div>
              );
            },
          },
          {
            key: "recipient",
            title: "Destinatário",
            sortable: "recipient",
            render: (d) => (
              <div className="flex flex-col text-sm">
                <span className="break-all">{d.recipient || "Sem destinatário"}</span>
                {d.recipient_name && <span className="text-muted-foreground">{d.recipient_name}</span>}
              </div>
            ),
          },
          {
            key: "status",
            title: "Status",
            sortable: "status",
            render: (d) => (
              <div className="flex flex-col items-start gap-1">
                <DispatchStatusBadge status={d.status} />
                {d.attempts > 1 && <span className="text-xs text-muted-foreground">{d.attempts} tentativas</span>}
              </div>
            ),
          },
          { key: "delivery_event", title: "Entrega", render: (d) => <DeliveryEventBadge event={d.delivery_event} /> },
          { key: "portal_name", title: "Portal", render: (d) => d.portal_name ?? "—" },
        ]}
        actions={(d) => (canResend && d.can_resend && d.status !== "SENT" ? <ResendButton id={d.id} compact /> : null)}
        empty={{ title: "Nenhum disparo encontrado", description: "Os disparos são gravados automaticamente a cada e-mail ou chamada de CRM." }}
      />
      <PaginationBar page={page} />
    </>
  );
}
