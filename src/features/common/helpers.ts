/** Converte o conteúdo de um textarea "um por linha" em lista sem vazios/duplicados. */
export function rowsToList(text: string | null | undefined): string[] {
  if (!text) return [];
  return [...new Set(text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean))];
}

export function listToRows(list: string[] | null | undefined): string {
  return (list ?? []).join("\n");
}

/** ISO (`2026-10-03T12:52:21`) → valor aceito por `<input type="datetime-local">`. */
export function toDatetimeLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  return iso.slice(0, 16);
}

/** Decimal da API (string ou número) → número para inputs; `null` quando ausente. */
export function toNumberOrNull(v: string | number | null | undefined): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
}

export const STATUS_FILTER = {
  name: "is_active",
  label: "Status",
  options: [
    { value: "true", label: "Ativos" },
    { value: "false", label: "Inativos" },
  ],
};

/** `LookupOption[]` → opções do `Toolbar`. */
export function lookupOptions(list: Array<{ key: string; value: string }>) {
  return list.map((o) => ({ value: o.key, label: o.value }));
}
