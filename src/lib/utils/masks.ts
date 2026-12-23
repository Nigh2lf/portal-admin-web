/**
 * Máscaras de digitação usadas nos formulários do admin.
 * Valor: o input mostra "1.250.000,00" e a API recebe "1250000.00".
 * Telefone: o input mostra "(24) 99999-9116"; a API guarda só os dígitos ("24999999116")
 * e as telas formatam com `formatPhone` (`@/lib/utils/format`).
 */
const brl = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Aplica a máscara a partir do que foi digitado (só dígitos contam; os 2 últimos são centavos). */
export function maskBRL(typed: string) {
  const digits = typed.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  if (!digits) return "";
  return brl.format(Number(digits) / 100);
}

/** "1.250.000,00" → "1250000.00" (ou null quando vazio). */
export function brlToDecimal(masked: string): string | null {
  const digits = masked.replace(/\D/g, "");
  if (!digits) return null;
  return (Number(digits) / 100).toFixed(2);
}

/** "1250000.00" ou 1250000 (API) → "1.250.000,00" (input). */
export function decimalToBRL(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return "";
  const n = Number(value);
  return Number.isNaN(n) ? "" : brl.format(n);
}

/**
 * Telefone brasileiro com DDD: "(24) 2242-0000" (fixo, 10 dígitos) ou "(24) 99999-9116"
 * (celular, 11). Número salvo com o 55 do país (WhatsApp dos portais) perde o 55 na tela.
 */
export function maskPhone(typed: string) {
  let d = typed.replace(/\D/g, "");
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  d = d.slice(0, 11);
  if (!d) return "";
  if (d.length <= 2) return `(${d}`;
  const ddd = d.slice(0, 2);
  const rest = d.slice(2);
  if (rest.length <= 4) return `(${ddd}) ${rest}`;
  // Celular tem 9 dígitos depois do DDD (5 + 4); fixo, 8 (4 + 4).
  const split = rest.length === 9 ? 5 : 4;
  return `(${ddd}) ${rest.slice(0, split)}-${rest.slice(split)}`;
}
