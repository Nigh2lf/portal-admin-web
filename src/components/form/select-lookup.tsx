"use client";

import { useEffect, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { searchLookup } from "@/lib/actions/crud";
import type { LookupOption } from "@/lib/api/types";

interface Props {
  id: string;
  /** Caminho do recurso com `/lookup/` (ex.: `cities`). */
  resource: string;
  params?: Record<string, string | undefined>;
  value: string | null | undefined;
  onChange: (v: string | null) => void;
  placeholder?: string;
  initialOptions?: LookupOption[];
  allowEmpty?: boolean;
  disabled?: boolean;
}

/** Select alimentado por `GET /<recurso>/lookup/`; recarrega quando `params` muda. */
export function SelectLookup({ id, resource, params, value, onChange, placeholder = "Selecione…", initialOptions, allowEmpty = true, disabled }: Props) {
  const [options, setOptions] = useState<LookupOption[]>(initialOptions ?? []);
  const [loading, setLoading] = useState(!initialOptions);
  const key = JSON.stringify(params ?? {});

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const o = await searchLookup(resource, JSON.parse(key)).catch(() => [] as LookupOption[]);
      if (!active) return;
      setOptions(o);
      setLoading(false);
    };
    void load();
    return () => {
      active = false;
    };
  }, [resource, key]);

  return (
    <Select value={value ?? "__vazio"} onValueChange={(v) => onChange(v === "__vazio" ? null : v)} disabled={disabled || loading}>
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder={loading ? "Carregando…" : placeholder} />
      </SelectTrigger>
      <SelectContent>
        {allowEmpty && <SelectItem value="__vazio">—</SelectItem>}
        {options.map((o) => (
          <SelectItem key={o.key} value={o.key}>{o.value}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
