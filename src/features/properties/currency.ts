/**
 * Máscara BRL para inputs: o formulário guarda "1.250.000,00" e a API recebe "1250000.00".
 */
const fmt = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Aplica a máscara a partir do que foi digitado (só dígitos contam; os 2 últimos são centavos). */
export function maskBRL(typed: string) {
  const digits = typed.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  if (!digits) return "";
  return fmt.format(Number(digits) / 100);
}

/** "1.250.000,00" → "1250000.00" (ou null quando vazio). */
export function brlToDecimal(masked: string): string | null {
  const digits = masked.replace(/\D/g, "");
  if (!digits) return null;
  return (Number(digits) / 100).toFixed(2);
}

/** "1250000.00" (API) → "1.250.000,00" (input). */
export function decimalToBRL(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return "";
  const n = Number(value);
  return Number.isNaN(n) ? "" : fmt.format(n);
}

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
