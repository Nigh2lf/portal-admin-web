import { formatCurrency } from "@/lib/utils/format";

/** Faixa de preço em BRL para encomendas (`min_price`/`max_price` podem ser nulos). */
export function priceRange(min: string | null, max: string | null) {
  if (!min && !max) return "—";
  if (min && max) return `${formatCurrency(min)} a ${formatCurrency(max)}`;
  return min ? `A partir de ${formatCurrency(min)}` : `Até ${formatCurrency(max)}`;
}
