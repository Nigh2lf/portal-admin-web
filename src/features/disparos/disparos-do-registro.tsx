import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SecaoDetalhe } from "@/features/compartilhado/detalhe";
import { recurso } from "@/lib/api/resources";
import { getSession, pode } from "@/lib/auth/session";
import { formatarData } from "@/lib/utils/format";
import { BotaoReenviar } from "./botao-reenviar";
import { EventoEntregaBadge, StatusDisparoBadge } from "./status-disparo";
import { rotuloTipoDisparo, type DisparoLista } from "./types";

interface Props {
  /** `source_type` do registro na API (ex.: `property_inquiry`). */
  tipo: string;
  id: string;
  /** Rota desta página, revalidada depois de um reenvio. */
  rota: string;
}

/** Seção "Disparos" do detalhe de um lead: cada e-mail e chamada de CRM feitos a partir dele. */
export async function DisparosDoRegistro({ tipo, id, rota }: Props) {
  const sessao = await getSession();
  if (!pode(sessao, "dispatch")) return null;
  const pagina = await recurso
    .listar<DisparoLista>("dispatches", { source_type: tipo, source_id: id, ordering: "created_at", page_size: 100 })
    .catch(() => null);
  const podeReenviar = pode(sessao, "dispatch", "create");

  return (
    <SecaoDetalhe titulo="Disparos" descricao="E-mails e chamadas de CRM que o sistema fez a partir deste registro.">
      {!pagina ? (
        <p className="text-sm text-destructive">Não foi possível carregar os disparos.</p>
      ) : pagina.results.length === 0 ? (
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
              {pagina.results.map((d) => (
                <TableRow key={d.id}>
                  <TableCell>
                    <Link href={`/disparos/${d.id}`} className="font-medium hover:underline">{rotuloTipoDisparo(d.kind)}</Link>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="break-all">{d.recipient || "Sem destinatário"}</span>
                      {d.recipient_name && <span className="text-xs text-muted-foreground">{d.recipient_name}</span>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col items-start gap-1">
                      <StatusDisparoBadge status={d.status} />
                      {d.attempts > 1 && <span className="text-xs text-muted-foreground">{d.attempts} tentativas</span>}
                    </div>
                  </TableCell>
                  <TableCell><EventoEntregaBadge evento={d.delivery_event} /></TableCell>
                  <TableCell className="whitespace-nowrap">{formatarData(d.sent_at ?? d.created_at, true)}</TableCell>
                  <TableCell className="text-right">
                    {podeReenviar && d.can_resend && <BotaoReenviar id={d.id} revalidar={[rota]} compacto />}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </SecaoDetalhe>
  );
}
