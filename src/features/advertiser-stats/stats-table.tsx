"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Eye, Search, Send } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatNumber } from "@/lib/utils/format";
import { previewReport, sendReports } from "./actions";
import type { AdvertiserStatsRow, AdvertiserStatsSummary, ReportPreview, SortKey } from "./types";

const COLUMNS: Array<{ key: SortKey; label: string; title?: string }> = [
  { key: "properties", label: "Imóveis", title: "Imóveis ativos hoje" },
  { key: "views", label: "Visualizações" },
  { key: "phone_clicks", label: "Telefone" },
  { key: "whatsapp_clicks", label: "WhatsApp" },
  { key: "inquiries", label: "Mensagens" },
  { key: "property_requests", label: "Encomendas" },
  { key: "total_leads", label: "Total" },
  { key: "performance", label: "%", title: "Oportunidades por imóvel (total ÷ imóveis × 100)" },
];

function formatPercent(value: number | null) {
  return value === null ? "—" : `${value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
}

function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

interface Props {
  summary: AdvertiserStatsSummary;
  /** Permissão de criar em `advertiser_stats`: sem ela, só consulta e pré-visualiza. */
  canSend: boolean;
}

export function StatsTable({ summary, canSend }: Props) {
  const period = { start: summary.start, end: summary.end };
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: "total_leads", desc: true });
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(() => new Set(summary.rows.filter((r) => r.suggested).map((r) => r.id)));
  const [preview, setPreview] = useState<{ row: AdvertiserStatsRow; data: ReportPreview | null; error?: string } | null>(null);
  const [confirmIds, setConfirmIds] = useState<string[] | null>(null);
  const [sending, startSending] = useTransition();

  const rows = useMemo(() => {
    const q = normalize(query.trim());
    const filtered = q ? summary.rows.filter((r) => normalize(r.name).includes(q)) : summary.rows;
    const value = (r: AdvertiserStatsRow) => (sort.key === "name" ? normalize(r.name) : (r[sort.key] ?? -1));
    return [...filtered].sort((a, b) => {
      const va = value(a);
      const vb = value(b);
      const cmp = va < vb ? -1 : va > vb ? 1 : 0;
      return sort.desc ? -cmp : cmp;
    });
  }, [summary.rows, query, sort]);

  const sendable = rows.filter((r) => r.email);
  const allVisibleSelected = sendable.length > 0 && sendable.every((r) => selected.has(r.id));
  const someVisibleSelected = sendable.some((r) => selected.has(r.id));

  const toggle = (id: string, on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const toggleVisible = (on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      for (const r of sendable) {
        if (on) next.add(r.id);
        else next.delete(r.id);
      }
      return next;
    });

  const sortBy = (key: SortKey) => setSort((s) => (s.key === key ? { key, desc: !s.desc } : { key, desc: key !== "name" }));

  const openPreview = async (row: AdvertiserStatsRow) => {
    setPreview({ row, data: null });
    const r = await previewReport(row.id, period);
    setPreview((current) => (current?.row.id === row.id ? { row, data: r.ok ? (r.data ?? null) : null, error: r.ok ? undefined : r.message } : current));
  };

  const send = (ids: string[]) =>
    startSending(async () => {
      const r = await sendReports(ids, period);
      setConfirmIds(null);
      if (!r.ok || !r.data) {
        toast.error(r.message ?? "Não foi possível enviar os relatórios.");
        return;
      }
      const { queued, skipped } = r.data;
      toast.success(`${queued} relatório(s) na fila de envio. Acompanhe em Disparos.`, {
        description: skipped.length ? `Sem e-mail, ficaram de fora: ${skipped.join(", ")}.` : undefined,
      });
      setPreview(null);
    });

  const selectedRows = summary.rows.filter((r) => selected.has(r.id) && r.email);
  const confirmNames = confirmIds ? summary.rows.filter((r) => confirmIds.includes(r.id)).map((r) => r.name) : [];

  const SortHeader = ({ col }: { col: { key: SortKey; label: string; title?: string } }) => (
    <TableHead className="text-right" aria-sort={sort.key === col.key ? (sort.desc ? "descending" : "ascending") : undefined}>
      <button type="button" onClick={() => sortBy(col.key)} title={col.title} className="inline-flex items-center gap-1 hover:text-foreground">
        {col.label}
        {sort.key === col.key && (sort.desc ? <ArrowDown className="size-3" aria-hidden /> : <ArrowUp className="size-3" aria-hidden />)}
      </button>
    </TableHead>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar imobiliária…" aria-label="Buscar imobiliária" className="w-64 pl-8" />
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={() => setSelected(new Set(summary.rows.filter((r) => r.suggested).map((r) => r.id)))}>
          Marcar sugeridas
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setSelected(new Set())} disabled={selected.size === 0}>
          Desmarcar todas
        </Button>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-sm text-muted-foreground">{selectedRows.length} selecionada(s)</span>
          {canSend && (
            <Button type="button" onClick={() => setConfirmIds(selectedRows.map((r) => r.id))} disabled={selectedRows.length === 0 || sending}>
              <Send data-icon="inline-start" /> Enviar relatório
            </Button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  aria-label="Marcar todas as visíveis"
                  checked={allVisibleSelected ? true : someVisibleSelected ? "indeterminate" : false}
                  onCheckedChange={(v) => toggleVisible(v === true)}
                  disabled={sendable.length === 0}
                />
              </TableHead>
              <TableHead aria-sort={sort.key === "name" ? (sort.desc ? "descending" : "ascending") : undefined}>
                <button type="button" onClick={() => sortBy("name")} className="inline-flex items-center gap-1 hover:text-foreground">
                  Imobiliária
                  {sort.key === "name" && (sort.desc ? <ArrowDown className="size-3" aria-hidden /> : <ArrowUp className="size-3" aria-hidden />)}
                </button>
              </TableHead>
              {COLUMNS.map((col) => (
                <SortHeader key={col.key} col={col} />
              ))}
              <TableHead className="text-right"><span className="sr-only">E-mail</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={COLUMNS.length + 3} className="py-10 text-center text-muted-foreground">Nenhuma imobiliária encontrada.</TableCell>
              </TableRow>
            )}
            {rows.map((r) => (
              <TableRow key={r.id} data-state={selected.has(r.id) ? "selected" : undefined} className={r.properties === 0 ? "text-muted-foreground" : undefined}>
                <TableCell>
                  <Checkbox
                    aria-label={`Enviar relatório para ${r.name}`}
                    checked={selected.has(r.id)}
                    onCheckedChange={(v) => toggle(r.id, v === true)}
                    disabled={!r.email}
                    title={r.email ? undefined : "Sem e-mail cadastrado"}
                  />
                </TableCell>
                <TableCell className="min-w-64 whitespace-normal">
                  <div className="flex items-center gap-3">
                    {r.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element -- logo externo (S3), tamanho fixo
                      <img src={r.logo_url} alt="" className="h-8 w-14 shrink-0 rounded bg-white object-contain" />
                    ) : (
                      <span className="h-8 w-14 shrink-0 rounded bg-muted" aria-hidden />
                    )}
                    <div className="min-w-0">
                      <Link href={`/anunciantes/${r.id}`} className="font-medium text-foreground hover:underline">{r.name}</Link>
                      <p className="truncate text-xs text-muted-foreground">
                        {r.type_label} · {r.portal_name}
                        {!r.email && " · sem e-mail"}
                        {r.email && !r.notify_by_email && " · não pediu aviso por e-mail"}
                      </p>
                    </div>
                  </div>
                </TableCell>
                {COLUMNS.map((col) => (
                  <TableCell key={col.key} className={col.key === "total_leads" ? "text-right font-semibold tabular-nums" : "text-right tabular-nums"}>
                    {col.key === "performance" ? formatPercent(r.performance) : formatNumber(r[col.key])}
                  </TableCell>
                ))}
                <TableCell className="text-right">
                  <Button type="button" variant="ghost" size="sm" onClick={() => openPreview(r)} aria-label={`Ver o e-mail de ${r.name}`}>
                    <Eye data-icon="inline-start" /> E-mail
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell />
              <TableCell>
                Pessoas físicas <span className="text-xs font-normal text-muted-foreground">({formatNumber(summary.owners.count)} proprietários, somados)</span>
              </TableCell>
              <TableCell className="text-right tabular-nums">{formatNumber(summary.owners.properties)}</TableCell>
              <TableCell className="text-right tabular-nums">{formatNumber(summary.owners.views)}</TableCell>
              <TableCell className="text-right tabular-nums">{formatNumber(summary.owners.phone_clicks)}</TableCell>
              <TableCell className="text-right tabular-nums">{formatNumber(summary.owners.whatsapp_clicks)}</TableCell>
              <TableCell className="text-right tabular-nums">{formatNumber(summary.owners.inquiries)}</TableCell>
              <TableCell className="text-right tabular-nums">—</TableCell>
              <TableCell className="text-right tabular-nums">{formatNumber(summary.owners.total_leads)}</TableCell>
              <TableCell className="text-right">—</TableCell>
              <TableCell />
            </TableRow>
            <TableRow>
              <TableCell />
              <TableCell className="font-semibold">Total</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">{formatNumber(summary.totals.properties)}</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">{formatNumber(summary.totals.views)}</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">{formatNumber(summary.totals.phone_clicks)}</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">{formatNumber(summary.totals.whatsapp_clicks)}</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">{formatNumber(summary.totals.inquiries)}</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">{formatNumber(summary.totals.property_requests)}</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">{formatNumber(summary.totals.total_leads)}</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">{formatPercent(summary.totals.performance)}</TableCell>
              <TableCell />
            </TableRow>
          </TableFooter>
        </Table>
      </div>

      <Dialog open={preview !== null} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="flex max-h-[90vh] flex-col sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>E-mail de relatório: {preview?.row.name}</DialogTitle>
            <DialogDescription>É exatamente o que o anunciante vai receber para o período {summary.period_label}. Nada foi enviado.</DialogDescription>
          </DialogHeader>
          {preview?.error ? (
            <p className="text-sm text-destructive">{preview.error}</p>
          ) : !preview?.data ? (
            <div className="flex flex-col gap-2">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-[420px] w-full" />
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-3">
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                <dt className="text-muted-foreground">Para</dt>
                <dd>{preview.data.to_email ? `${preview.data.to_name} <${preview.data.to_email}>` : <Badge variant="secondary">Sem e-mail: não pode receber</Badge>}</dd>
                <dt className="text-muted-foreground">Assunto</dt>
                <dd className="font-medium">{preview.data.subject}</dd>
              </dl>
              <iframe title={`Pré-visualização do e-mail para ${preview.row.name}`} srcDoc={preview.data.html} sandbox="" className="min-h-[420px] w-full flex-1 rounded-lg border bg-white" />
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setPreview(null)}>Fechar</Button>
            {canSend && preview?.data?.can_send && (
              <Button type="button" onClick={() => setConfirmIds([preview.row.id])} disabled={sending}>
                <Send data-icon="inline-start" /> Enviar só para esta
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmIds !== null} onOpenChange={(open) => !open && !sending && setConfirmIds(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Enviar {confirmIds?.length === 1 ? "o relatório" : `${confirmIds?.length ?? 0} relatórios`}?</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmIds?.length === 1
                ? `${confirmNames[0]} vai receber por e-mail o relatório de ${summary.period_label}.`
                : `Cada imobiliária marcada recebe por e-mail o próprio relatório de ${summary.period_label}.`}{" "}
              O envio roda em segundo plano; cada e-mail aparece em Disparos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={sending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                if (confirmIds) send(confirmIds);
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
