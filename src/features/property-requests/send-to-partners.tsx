"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, Send } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { callApi } from "@/lib/actions/crud";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/utils/format";
import type { PartnerGroup, RequestPartner, RequestPartners, SendToPartnersResult } from "./types";

function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

function LastDispatch({ partner }: { partner: RequestPartner }) {
  if (!partner.last_status) return null;
  if (partner.last_status === "SENT") {
    return (
      <Badge variant="secondary" className="font-normal">
        Recebeu em {formatDate(partner.last_dispatch_at, true)}
      </Badge>
    );
  }
  if (partner.last_status === "PENDING") return <Badge variant="outline" className="font-normal">Na fila de envio</Badge>;
  return <Badge variant="destructive" className="font-normal">Envio falhou</Badge>;
}

interface Props {
  requestId: string;
  partners: RequestPartners;
  /** Permissão de criar em `property_request`: sem ela, só consulta quem recebeu. */
  canSend: boolean;
}

/** Repasse da encomenda: anunciantes que recebem encomendas, por cidade, para escolher e enviar. */
export function SendToPartners({ requestId, partners, canSend }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [confirming, setConfirming] = useState(false);
  const [sending, startSending] = useTransition();

  const everyone = useMemo(() => partners.groups.flatMap((g) => g.advertisers), [partners]);
  const groups = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return partners.groups;
    return partners.groups
      .map((g) => ({ ...g, advertisers: g.advertisers.filter((a) => normalize(`${a.name} ${a.email}`).includes(q)) }))
      .filter((g) => g.advertisers.length > 0);
  }, [partners, query]);

  const toggle = (ids: string[], on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      for (const id of ids) {
        if (on) next.add(id);
        else next.delete(id);
      }
      return next;
    });

  const chosen = everyone.filter((a) => selected.has(a.id));
  const again = chosen.filter((a) => a.last_status === "SENT");

  const send = () =>
    startSending(async () => {
      const r = await callApi<SendToPartnersResult>(
        `/property-requests/${requestId}/send-to-partners/`,
        "POST",
        { advertisers: chosen.map((a) => a.id) },
        [`/encomendas/${requestId}`, "/encomendas"],
      );
      setConfirming(false);
      if (!r.ok || !r.data) {
        toast.error(r.message ?? "Não foi possível enviar a encomenda.");
        return;
      }
      const { queued, skipped } = r.data;
      toast.success(`Encomenda na fila de envio para ${queued} anunciante(s). Acompanhe em Disparos.`, {
        description: skipped ? `${skipped} não estão mais aptos a receber e ficaram de fora.` : undefined,
      });
      setSelected(new Set());
      router.refresh();
    });

  if (everyone.length === 0) {
    return <p className="text-sm text-muted-foreground">Nenhum anunciante publicado está marcado para receber encomendas.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar anunciante…"
            aria-label="Buscar anunciante"
            className="pl-8"
          />
        </div>
        <p className="text-sm text-muted-foreground">
          {everyone.length} anunciante(s) recebem encomendas
          {partners.sent_count > 0 && ` · ${partners.sent_count} já receberam esta`}
        </p>
      </div>

      {groups.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum anunciante encontrado.</p>
      ) : (
        groups.map((group) => (
          <PartnerGroupBlock key={group.portal} group={group} selected={selected} canSend={canSend} onToggle={toggle} />
        ))
      )}

      {canSend && (
        <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card/95 p-3 backdrop-blur">
          <p className="text-sm">
            {chosen.length === 0 ? "Marque quem deve receber a encomenda." : `${chosen.length} anunciante(s) selecionado(s)`}
          </p>
          <div className="flex gap-2">
            {chosen.length > 0 && (
              <Button type="button" variant="ghost" onClick={() => setSelected(new Set())} disabled={sending}>
                Desmarcar todos
              </Button>
            )}
            <Button type="button" onClick={() => setConfirming(true)} disabled={chosen.length === 0 || sending}>
              <Send data-icon="inline-start" /> Enviar encomenda
            </Button>
          </div>
        </div>
      )}

      <AlertDialog open={confirming} onOpenChange={(open) => !open && !sending && setConfirming(false)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Enviar a encomenda para {chosen.length} anunciante(s)?</AlertDialogTitle>
            <AlertDialogDescription>
              Cada um recebe um e-mail com o perfil procurado; a resposta vai direto para o cliente.
              {again.length > 0 && ` ${again.length} já receberam esta encomenda e vão receber de novo.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <p className="max-h-40 overflow-y-auto text-sm text-muted-foreground">{chosen.map((a) => a.name).join(", ")}</p>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={sending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                send();
              }}
              disabled={sending}
            >
              {sending ? "Enviando…" : "Enviar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

interface GroupProps {
  group: PartnerGroup;
  selected: Set<string>;
  canSend: boolean;
  onToggle: (ids: string[], on: boolean) => void;
}

function PartnerGroupBlock({ group, selected, canSend, onToggle }: GroupProps) {
  const ids = group.advertisers.map((a) => a.id);
  const count = ids.filter((id) => selected.has(id)).length;
  const all = count === ids.length;
  const notReceived = group.advertisers.filter((a) => a.last_status !== "SENT").map((a) => a.id);
  const headingId = `partners-${group.portal}`;

  return (
    <section aria-labelledby={headingId} className="rounded-lg border">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-3 py-2">
        <div className="flex items-center gap-2">
          <h3 id={headingId} className="text-sm font-semibold">{group.city_name}</h3>
          <span className="text-xs text-muted-foreground">{group.portal_name}</span>
          {group.is_request_portal && <Badge variant="outline" className="font-normal">Portal da encomenda</Badge>}
        </div>
        {canSend && (
          <div className="flex items-center gap-1">
            <span className="mr-1 text-xs text-muted-foreground tabular-nums">{count} de {ids.length}</span>
            {notReceived.length > 0 && notReceived.length < ids.length && (
              <Button type="button" variant="ghost" size="sm" onClick={() => onToggle(notReceived, true)}>
                Marcar quem não recebeu
              </Button>
            )}
            <Button type="button" variant="ghost" size="sm" onClick={() => onToggle(ids, !all)}>
              {all ? "Desmarcar todos" : "Marcar todos"}
            </Button>
          </div>
        )}
      </header>
      <ul className="grid gap-x-4 p-2 sm:grid-cols-2">
        {group.advertisers.map((partner) => {
          const inputId = `partner-${partner.id}`;
          const body = (
            <>
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-medium">{partner.name}</span>
                <span className="truncate text-xs text-muted-foreground">{partner.email}</span>
              </span>
              <span className="ml-auto shrink-0"><LastDispatch partner={partner} /></span>
            </>
          );
          return (
            <li key={partner.id}>
              {canSend ? (
                <label
                  htmlFor={inputId}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm hover:bg-muted/60",
                    selected.has(partner.id) && "bg-muted/60",
                  )}
                >
                  <Checkbox
                    id={inputId}
                    checked={selected.has(partner.id)}
                    onCheckedChange={(checked) => onToggle([partner.id], checked === true)}
                  />
                  {body}
                </label>
              ) : (
                <div className="flex items-center gap-3 px-2 py-2 text-sm">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
