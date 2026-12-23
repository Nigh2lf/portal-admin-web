"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Option {
  value: string;
  label: string;
}

/** Hoje em Brasília, `YYYY-MM-DD` (o mesmo dia que a API usa). */
function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

/** Primeiro e último dia do mês `offset` meses antes do atual. */
function monthRange(offset: number) {
  const [y, m] = today().split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1 - offset, 1));
  const last = new Date(Date.UTC(y, m - offset, 0));
  return { start: first.toISOString().slice(0, 10), end: last.toISOString().slice(0, 10) };
}

const PRESETS = [
  { offset: 0, label: "Este mês" },
  { offset: 1, label: "Mês passado" },
];

/** Período e portal da tela de estatísticas, refletidos na URL (`?start=&end=&portal=`). */
export function StatsFilters({ start, end, portals }: { start: string; end: string; portals: Option[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const update = (patch: Record<string, string>) => {
    const q = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) q.set(k, v);
      else q.delete(k);
    }
    router.push(`${pathname}?${q.toString()}`);
  };

  const active = PRESETS.find((p) => {
    const r = monthRange(p.offset);
    return r.start === start && r.end === end;
  })?.offset;
  const hasFilter = ["start", "end", "portal"].some((k) => sp.get(k));

  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      <div role="group" aria-label="Período rápido" className="flex rounded-lg border p-0.5">
        {PRESETS.map((p) => (
          <Button
            key={p.offset}
            type="button"
            size="sm"
            variant={active === p.offset ? "secondary" : "ghost"}
            aria-pressed={active === p.offset}
            onClick={() => update(monthRange(p.offset))}
          >
            {p.label}
          </Button>
        ))}
      </div>
      <fieldset className="flex items-center gap-2">
        <legend className="sr-only">Período</legend>
        <Label htmlFor="estatisticas-de" className="text-muted-foreground">De</Label>
        <Input id="estatisticas-de" type="date" className="w-40" value={start} max={end} onChange={(e) => e.target.value && update({ start: e.target.value })} />
        <Label htmlFor="estatisticas-ate" className="text-muted-foreground">até</Label>
        <Input id="estatisticas-ate" type="date" className="w-40" value={end} min={start} onChange={(e) => e.target.value && update({ end: e.target.value })} />
      </fieldset>
      <Select value={sp.get("portal") ?? ""} onValueChange={(v) => update({ portal: v === "__todos" ? "" : v })}>
        <SelectTrigger className="w-52" aria-label="Portal">
          <SelectValue placeholder="Portal: todos" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__todos">Portal: todos</SelectItem>
          {portals.map((o) => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      {hasFilter && (
        <Button type="button" variant="ghost" onClick={() => router.push(pathname)}>
          <X data-icon="inline-start" /> Limpar
        </Button>
      )}
    </div>
  );
}
