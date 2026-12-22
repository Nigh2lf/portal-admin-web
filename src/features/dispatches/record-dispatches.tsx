import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DetailSection } from "@/features/shared/detail";
import { resource } from "@/lib/api/resources";
import { getSession, hasPermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";
import { ResendButton } from "./resend-button";
import { DeliveryEventBadge, DispatchStatusBadge } from "./dispatch-status";
import { dispatchKindLabel, type DispatchListItem } from "./types";

interface Props {
  /** `source_type` do registro na API (ex.: `property_inquiry`). */
  type: string;
  id: string;
  /** Rota desta página, revalidada depois de um reenvio. */
  route: string;
}

/** Seção "Disparos" do detalhe de um lead: cada e-mail e chamada de CRM feitos a partir dele. */
export async function RecordDispatches({ type, id, route }: Props) {
  const session = await getSession();
  if (!hasPermission(session, "dispatch")) return null;
  const page = await resource
    .list<DispatchListItem>("dispatches", { source_type: type, source_id: id, ordering: "created_at", page_size: 100 })
    .catch(() => null);
  const canResend = hasPermission(session, "dispatch", "create");

  return (
    <DetailSection title="Disparos" description="E-mails e chamadas de CRM que o sistema fez a partir deste registro.">
      {!page ? (
        <p className="text-sm text-destructive">Não foi possível carregar os disparos.</p>
      ) : page.results.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum disparo registrado. Registros anteriores à auditoria de envios não têm histórico.</p>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Envio</TableHead>
                <TableHead>Destinatário</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Entrega</TableHead>
                <TableHead>Quando</TableHead>
                <TableHead className="text-right"><span className="sr-only">Ações</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {page.results.map((d) => (
                <TableRow key={d.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <Link href={`/disparos/${d.id}`} className="font-medium hover:underline">{dispatchKindLabel(d.kind)}</Link>
                      {d.subject && <span className="text-xs text-muted-foreground">{d.subject}</span>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="break-all">{d.recipient || "Sem destinatário"}</span>
                      {d.recipient_name && <span className="text-xs text-muted-foreground">{d.recipient_name}</span>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col items-start gap-1">
                      <DispatchStatusBadge status={d.status} />
                      {d.attempts > 1 && <span className="text-xs text-muted-foreground">{d.attempts} tentativas</span>}
                    </div>
                  </TableCell>
                  <TableCell><DeliveryEventBadge event={d.delivery_event} /></TableCell>
                  <TableCell className="whitespace-nowrap">{formatDate(d.sent_at ?? d.created_at, true)}</TableCell>
                  <TableCell className="text-right">
                    {canResend && d.can_resend && <ResendButton id={d.id} revalidate={[route]} compact />}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </DetailSection>
  );
}
