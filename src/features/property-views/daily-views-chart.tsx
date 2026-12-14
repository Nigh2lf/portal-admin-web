"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils";
import { formatDay, type DailyViews } from "./types";

const PLOT_HEIGHT = "h-64";
const X_LABELS = 7;

/** Topo do eixo arredondado para 4 faixas de passo 1, 2, 2,5 ou 5 × 10ⁿ. */
function axisMax(max: number) {
  const raw = Math.max(max, 4) / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((f) => f * power).find((s) => s >= raw) ?? raw;
  return step * 4;
}

/**
 * Visualizações por dia em colunas (uma série, sem biblioteca de gráficos).
 * Passar o mouse, ou focar o gráfico e usar as setas, mostra o dia; clicar (ou Enter)
 * abre a lista de acessos do dia (`?dia=`). A média do período é a linha tracejada e
 * o pico leva o valor no topo.
 */
export function DailyViewsChart({ days, average, selectedDate }: { days: DailyViews[]; average: number; selectedDate?: string | null }) {
  const [active, setActive] = useState<number | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  if (days.length === 0) return null;

  const top = axisMax(Math.max(...days.map((d) => d.views)));
  const ticks = [0, 1, 2, 3, 4].map((i) => (top / 4) * i);
  const peak = days.reduce((best, d, i) => (d.views > days[best].views ? i : best), 0);
  const labelEvery = Math.max(1, Math.ceil(days.length / X_LABELS));
  const lastLabeled = days.length - 1 - ((days.length - 1) % labelEvery);
  // O último dia sempre tem rótulo, salvo se ficar colado no rótulo anterior.
  const xLabels = days
    .map((_, i) => i)
    .filter((i) => i % labelEvery === 0 || (i === days.length - 1 && i - lastLabeled >= labelEvery / 2));
  const dense = days.length > 90;
  const pct = (v: number) => `${(v / top) * 100}%`;
  const center = (i: number) => ((i + 0.5) / days.length) * 100;
  // A seleção é um índice: ao trocar o período o gráfico continua montado e o índice
  // antigo pode cair fora da nova lista de dias.
  const shown = active !== null && active < days.length ? active : null;
  const selected = selectedDate ? days.findIndex((d) => d.date === selectedDate) : -1;
  const highlighted = shown ?? (selected >= 0 ? selected : null);

  const select = (i: number) => {
    const q = new URLSearchParams(sp.toString());
    q.set("dia", days[i].date);
    q.delete("page");
    router.push(`${pathname}?${q.toString()}#acessos-do-dia`);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === "Enter" || e.key === " ") && shown !== null) {
      e.preventDefault();
      select(shown);
      return;
    }
    const keys: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, Home: -Infinity, End: Infinity };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const base = shown ?? days.length - 1;
    setActive(Math.min(days.length - 1, Math.max(0, base + keys[e.key])));
  };

  return (
    <figure className="flex flex-col gap-2">
      <div className="flex">
        {/* Eixo Y */}
        <div className={cn("relative w-14 shrink-0", PLOT_HEIGHT)} aria-hidden>
          {ticks.map((t) => (
            <span key={t} className="absolute right-2 translate-y-1/2 text-[11px] text-muted-foreground tabular-nums" style={{ bottom: pct(t) }}>
              {formatNumber(t)}
            </span>
          ))}
        </div>

        <div
          className={cn("relative flex-1 rounded-sm border-b outline-none focus-visible:ring-2 focus-visible:ring-ring/50", PLOT_HEIGHT)}
          tabIndex={0}
          role="group"
          aria-label={`Visualizações por dia, de ${formatDay(days[0].date, "long")} a ${formatDay(days[days.length - 1].date, "long")}. Pico de ${formatNumber(days[peak].views)} em ${formatDay(days[peak].date, "long")}; média de ${formatNumber(Math.round(average))} por dia. Use as setas para percorrer os dias e Enter para ver os acessos do dia.`}
          onKeyDown={onKeyDown}
          onBlur={() => setActive(null)}
          onPointerLeave={() => setActive(null)}
        >
          {ticks.slice(1).map((t) => (
            <div key={t} className="pointer-events-none absolute inset-x-0 border-t border-border/70" style={{ bottom: pct(t) }} aria-hidden />
          ))}

          <div className="absolute inset-0 flex items-end" aria-hidden>
            {days.map((d, i) => (
              <div
                key={d.date}
                className={cn("flex h-full min-w-0 flex-1 cursor-pointer items-end justify-center", !dense && "px-px")}
                onPointerEnter={() => setActive(i)}
                onClick={() => select(i)}
              >
                <div
                  className={cn(
                    "w-full max-w-6 rounded-t-[4px] bg-chart-2 transition-opacity",
                    highlighted !== null && highlighted !== i && "opacity-55",
                  )}
                  style={{ height: d.views > 0 ? `max(1px, ${pct(d.views)})` : 0 }}
                />
              </div>
            ))}
          </div>

          {/* Média do período */}
          {average > 0 && (
            <div className="pointer-events-none absolute inset-x-0 border-t-[1.5px] border-dashed border-muted-foreground/80" style={{ bottom: pct(average) }} aria-hidden />
          )}

          {/* Rótulo só no pico */}
          {shown === null && days[peak].views > 0 && (
            <span
              className="pointer-events-none absolute -translate-x-1/2 pb-0.5 text-xs font-semibold tabular-nums"
              style={{ left: `${center(peak)}%`, bottom: pct(days[peak].views) }}
              aria-hidden
            >
              {formatNumber(days[peak].views)}
            </span>
          )}

          {shown !== null && (
            <div
              className={cn(
                "pointer-events-none absolute top-2 z-10 rounded-md border bg-popover px-2.5 py-1.5 text-popover-foreground shadow-md",
                center(shown) < 15 ? "translate-x-0" : center(shown) > 85 ? "-translate-x-full" : "-translate-x-1/2",
              )}
              style={{ left: `${center(shown)}%` }}
              role="status"
            >
              <p className="text-base font-semibold tabular-nums">{formatNumber(days[shown].views)}</p>
              <p className="text-xs whitespace-nowrap text-muted-foreground capitalize">{formatDay(days[shown].date, "long")}</p>
              {days[shown].views > 0 && <p className="mt-0.5 text-[11px] whitespace-nowrap text-muted-foreground">Clique para ver os acessos</p>}
            </div>
          )}
        </div>

        {/* Nome e valor da linha de média, fora das barras */}
        <div className={cn("relative w-20 shrink-0", PLOT_HEIGHT)} aria-hidden>
          {average > 0 && (
            <span className="absolute left-1.5 translate-y-1/2 text-[11px] leading-tight text-muted-foreground tabular-nums" style={{ bottom: pct(average) }}>
              média
              <br />
              {formatNumber(Math.round(average))}/dia
            </span>
          )}
        </div>
      </div>

      {/* Eixo X */}
      <div className="relative mr-20 ml-14 h-4" aria-hidden>
        {xLabels.map((i) => (
          <span key={days[i].date} className="absolute -translate-x-1/2 text-[11px] whitespace-nowrap text-muted-foreground tabular-nums" style={{ left: `${center(i)}%` }}>
            {formatDay(days[i].date)}
          </span>
        ))}
      </div>
    </figure>
  );
}
