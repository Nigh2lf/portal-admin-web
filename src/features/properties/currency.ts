/** Máscara BRL do formulário de imóvel; as funções ficam em `@/lib/utils/masks` (compartilhadas). */
export { brlToDecimal, decimalToBRL, maskBRL } from "@/lib/utils/masks";

/** Área em m²: aceita "120,5" ou "120.5" e devolve "120.50" ou null. */
export function areaToDecimal(text: string): string | null {
  const t = text.trim().replace(",", ".");
  if (!t) return null;
  const n = Number(t);
  return Number.isNaN(n) ? null : n.toFixed(2);
}

export function decimalToArea(value: string | null | undefined) {
  if (value === null || value === undefined || value === "") return "";
  const n = Number(value);
  return Number.isNaN(n) ? "" : String(n).replace(".", ",");
}
