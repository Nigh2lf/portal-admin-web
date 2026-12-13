"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  /** Campo base do filtro na API (ex.: `created_at` → `created_at__gte`/`created_at__lte`). */
  field?: string;
  label?: string;
}

/** Lê o `YYYY-MM-DD` de um datetime ISO guardado na URL. */
function dateOnly(v: string | null) {
  return v ? v.slice(0, 10) : "";
}

/**
 * Par de datas (de/até) refletido na URL como `<campo>__gte=YYYY-MM-DDT00:00:00`
 * e `<campo>__lte=YYYY-MM-DDT23:59:59`, formato aceito pelos filtros da API.
 */
export function PeriodFilter({ field = "created_at", label = "Período" }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const fromKey = `${field}__gte`;
  const untilKey = `${field}__lte`;

  const update = (key: string, data: string, suffix: string) => {
    const q = new URLSearchParams(sp.toString());
    if (data) q.set(key, `${data}${suffix}`);
    else q.delete(key);
    q.delete("page");
    router.push(`${pathname}?${q.toString()}`);
  };

  return (
    <fieldset className="flex flex-wrap items-center gap-2">
      <legend className="sr-only">{label}</legend>
      <Label htmlFor={`${field}-de`} className="text-muted-foreground">De</Label>
      <Input
        id={`${field}-de`}
        type="date"
        className="w-40"
        value={dateOnly(sp.get(fromKey))}
        max={dateOnly(sp.get(untilKey)) || undefined}
        onChange={(e) => update(fromKey, e.target.value, "T00:00:00")}
      />
      <Label htmlFor={`${field}-ate`} className="text-muted-foreground">até</Label>
      <Input
        id={`${field}-ate`}
        type="date"
        className="w-40"
        value={dateOnly(sp.get(untilKey))}
        min={dateOnly(sp.get(fromKey)) || undefined}
        onChange={(e) => update(untilKey, e.target.value, "T23:59:59")}
      />
    </fieldset>
  );
}
