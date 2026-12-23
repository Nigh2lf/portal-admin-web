"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Combobox } from "@/components/form/combobox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface SelectFilter {
  name: string;
  label: string;
  options: Array<{ value: string; label: string }>;
  /** Opções vindas do banco (lookup): vira select com busca. */
  searchable?: boolean;
}

/** Busca + filtros refletidos na URL (`?search=&<filtro>=`). */
export function Toolbar({ placeholder = "Buscar…", filters = [], children }: { placeholder?: string; filters?: SelectFilter[]; children?: React.ReactNode }) {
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

  const hasFilter = sp.get("search") || filters.some((f) => sp.get(f.name));

  return (
    <form
      className="mb-4 flex flex-wrap items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        update({ search: String(new FormData(e.currentTarget).get("search") ?? "") });
      }}
    >
      <div className="relative w-full sm:w-72">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input name="search" defaultValue={sp.get("search") ?? ""} placeholder={placeholder} className="pl-8" aria-label="Buscar" />
      </div>
      {filters.map((f) =>
        f.searchable ? (
          <Combobox
            key={f.name}
            options={f.options}
            value={sp.get(f.name) || null}
            onChange={(v) => update({ [f.name]: v ?? "" })}
            placeholder={f.label}
            searchPlaceholder={`Buscar ${f.label.toLowerCase()}…`}
            emptyLabel={`${f.label}: todos`}
            aria-label={f.label}
            className="w-52"
          />
        ) : (
        <Select key={f.name} value={sp.get(f.name) ?? ""} onValueChange={(v) => update({ [f.name]: v === "__todos" ? "" : v })}>
          <SelectTrigger className="w-44" aria-label={f.label}>
            <SelectValue placeholder={f.label} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__todos">{f.label}: todos</SelectItem>
            {f.options.map((o) => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        ),
      )}
      <Button type="submit" variant="secondary">Filtrar</Button>
      {hasFilter && (
        <Button type="button" variant="ghost" onClick={() => router.push(pathname)}>
          <X data-icon="inline-start" /> Limpar
        </Button>
      )}
      {children && <div className="ml-auto flex gap-2">{children}</div>}
    </form>
  );
}
