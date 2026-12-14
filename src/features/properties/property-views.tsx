import { Eye } from "lucide-react";
import { formatDate, formatNumber } from "@/lib/utils/format";
import type { PropertyViewStats } from "./types";

/** Visualizações do imóvel no site, acima do formulário de edição. */
export function PropertyViews({ stats }: { stats: PropertyViewStats }) {
  const items = [
    { label: "Visualizações no site", value: formatNumber(stats.total) },
    { label: "Últimos 30 dias", value: formatNumber(stats.last_30_days) },
    { label: "Última visualização", value: stats.last_viewed_at ? formatDate(stats.last_viewed_at, true) : "Nunca" },
  ];
  return (
    <section aria-label="Visualizações do imóvel" className="mb-6 grid gap-3 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-3 rounded-lg border bg-card p-3">
          <Eye className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className="truncate text-lg font-semibold tabular-nums">{item.value}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
