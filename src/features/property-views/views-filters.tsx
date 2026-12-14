"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface Option {
  value: string;
  label: string;
}

const PRESETS = [
  { days: 7, label: "7 dias" },
  { days: 30, label: "30 dias" },
  { days: 90, label: "90 dias" },
  { days: 365, label: "12 meses" },
];

/** Hoje em Brasília, `YYYY-MM-DD` (o mesmo dia que a API usa). */
function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

function minusDays(date: string, days: number) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d - days)).toISOString().slice(0, 10);
}

/** Imobiliária com busca: a lista de anunciantes é longa demais para um select simples. */
function AdvertiserPicker({ options, value, onChange }: { options: Option[]; value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" role="combobox" aria-expanded={open} aria-label="Imobiliária" className="w-64 justify-between font-normal">
          <span className={cn("truncate", !selected && "text-muted-foreground")}>{selected?.label ?? "Imobiliária: todas"}</span>
          <ChevronsUpDown className="size-4 shrink-0 opacity-50" aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0" align="start">
        <Command>
          <CommandInput placeholder="Buscar imobiliária…" />
          <CommandList>
            <CommandEmpty>Nenhuma imobiliária encontrada.</CommandEmpty>
            <CommandGroup>
              <CommandItem
                value="__todas"
                onSelect={() => {
                  onChange("");
                  setOpen(false);
                }}
              >
                <Check className={cn("size-4", value ? "opacity-0" : "opacity-100")} aria-hidden />
                Todas
              </CommandItem>
              {options.map((o) => (
                <CommandItem
                  key={o.value}
                  value={`${o.label} ${o.value}`}
                  onSelect={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                >
                  <Check className={cn("size-4", o.value === value ? "opacity-100" : "opacity-0")} aria-hidden />
                  <span className="truncate">{o.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

/**
 * Filtros da tela de acessos, numa linha acima do gráfico e refletidos na URL
 * (`?start=&end=&advertiser=&portal=`). `start`/`end` são os do relatório aplicado.
 */
export function ViewsFilters({ start, end, advertisers, portals }: { start: string; end: string; advertisers: Option[]; portals: Option[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const update = (patch: Record<string, string>) => {
    const q = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) q.set(k, v);
      else q.delete(k);
    }
    q.delete("page");
    router.push(`${pathname}?${q.toString()}`);
  };

  const now = today();
  const activePreset = end === now ? PRESETS.find((p) => start === minusDays(now, p.days - 1))?.days : undefined;
  const hasFilter = ["start", "end", "advertiser", "portal", "dia"].some((k) => sp.get(k));

  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      <div role="group" aria-label="Período rápido" className="flex rounded-lg border p-0.5">
        {PRESETS.map((p) => (
          <Button
            key={p.days}
            type="button"
            size="sm"
            variant={activePreset === p.days ? "secondary" : "ghost"}
            aria-pressed={activePreset === p.days}
            onClick={() => update({ start: minusDays(now, p.days - 1), end: now })}
          >
            {p.label}
          </Button>
        ))}
      </div>
      <fieldset className="flex items-center gap-2">
        <legend className="sr-only">Período</legend>
        <Label htmlFor="acessos-de" className="text-muted-foreground">De</Label>
        <Input id="acessos-de" type="date" className="w-40" value={start} max={end} onChange={(e) => e.target.value && update({ start: e.target.value })} />
        <Label htmlFor="acessos-ate" className="text-muted-foreground">até</Label>
        <Input id="acessos-ate" type="date" className="w-40" value={end} min={start} max={now} onChange={(e) => e.target.value && update({ end: e.target.value })} />
      </fieldset>
      <AdvertiserPicker options={advertisers} value={sp.get("advertiser") ?? ""} onChange={(v) => update({ advertiser: v })} />
      <Select value={sp.get("portal") ?? ""} onValueChange={(v) => update({ portal: v === "__todos" ? "" : v })}>
        <SelectTrigger className="w-44" aria-label="Portal">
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
