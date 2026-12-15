import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DailyViewsChart } from "@/features/property-views/daily-views-chart";
import { DayViews } from "@/features/property-views/day-views";
import { formatDay, VIEW_REPORT_FILTERS, type PropertyViewItem, type PropertyViewReport } from "@/features/property-views/types";
import { ViewsFilters } from "@/features/property-views/views-filters";
import { lookupFilter } from "@/features/shared/filters";
import { ApiError, apiFetch } from "@/lib/api/client";
import { buildQuery } from "@/lib/api/resources";
import type { Paginated } from "@/lib/api/types";
import { requirePermission } from "@/lib/auth/session";
import { formatNumber } from "@/lib/utils/format";

export const metadata = { title: "Acessos aos imóveis" };

const DAY_PAGE_SIZE = 50;

function Stat({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
      {detail && <p className="mt-0.5 text-xs text-muted-foreground capitalize">{detail}</p>}
    </div>
  );
}

export default async function PropertyViewsPage({ searchParams }: PageProps<"/acessos">) {
  await requirePermission("property_view_stats");
  const sp = await searchParams;
  const params: Record<string, string> = {};
  for (const key of VIEW_REPORT_FILTERS) {
    const v = sp[key];
    const value = Array.isArray(v) ? v[0] : v;
    if (value) params[key] = value;
  }
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const dayParam = first(sp.dia);
  const day = dayParam && /^\d{4}-\d{2}-\d{2}$/.test(dayParam) ? dayParam : null;
  const dayPage = Number(first(sp.page) ?? 1) || 1;

  const [result, advertisers, portals] = await Promise.all([
    apiFetch<PropertyViewReport>(`/property-view-stats/${buildQuery(params)}`).then(
      (data) => ({ data, error: null }),
      (e: unknown) => {
        if (e instanceof ApiError && e.status === 400) {
          return { data: null, error: Object.values(e.errors ?? {}).flat()[0] ?? e.message };
        }
        throw e;
      },
    ),
    lookupFilter("advertiser", "Imobiliária", "advertisers"),
    lookupFilter("portal", "Portal", "portals"),
  ]);
  const report = result.data;
  // O dia só vale se estiver no período aplicado (o filtro pode ter mudado depois do clique).
  const selectedDay = report && day && report.days.some((d) => d.date === day) ? day : null;
  const dayViews = selectedDay
    ? await apiFetch<Paginated<PropertyViewItem>>(
        `/property-view-stats/views/${buildQuery({ date: selectedDay, advertiser: params.advertiser, portal: params.portal, page: dayPage, page_size: DAY_PAGE_SIZE })}`,
      )
    : null;
  const closeDayHref = `/acessos${buildQuery(params)}`;
  const dayHref = (date: string) => `/acessos${buildQuery({ ...params, dia: date })}#acessos-do-dia`;
  const peak = report?.days.reduce((best, d) => (d.views > best.views ? d : best), report.days[0]);
  const periodQuery = report ? `start=${report.start}&end=${report.end}` : "";

  return (
    <>
      <PageHeader
        title="Acessos aos imóveis"
        description="Visualizações da página de cada imóvel no site, por dia (horário de Brasília). O tráfego geral do site (home, busca, blog) fica no Google Analytics."
        crumbs={[{ label: "Imóveis", href: "/imoveis" }, { label: "Acessos" }]}
      />
      <ViewsFilters
        start={report?.start ?? params.start ?? ""}
        end={report?.end ?? params.end ?? ""}
        advertisers={advertisers.options}
        portals={portals.options}
      />

      {!report ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Período inválido</AlertTitle>
          <AlertDescription>{result.error}</AlertDescription>
        </Alert>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Visualizações no período" value={formatNumber(report.total)} detail={`${formatDay(report.start)} a ${formatDay(report.end)}`} />
            <Stat label="Média por dia" value={formatNumber(Math.round(report.daily_average))} detail={`${report.days.length} dias`} />
            <Stat label="Imóveis vistos" value={formatNumber(report.properties_viewed)} />
            <Stat
              label="Dia com mais visualizações"
              value={peak && peak.views > 0 ? formatNumber(peak.views) : "—"}
              detail={peak && peak.views > 0 ? formatDay(peak.date, "long") : undefined}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Visualizações por dia</CardTitle>
              <CardDescription>Cada abertura da página de um imóvel no site conta uma visualização.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {report.total > 0 ? (
                <DailyViewsChart
                  key={`${report.start}:${report.end}:${params.advertiser ?? ""}:${params.portal ?? ""}`}
                  days={report.days}
                  average={report.daily_average}
                  selectedDate={selectedDay}
                />
              ) : (
                <p className="py-12 text-center text-sm text-muted-foreground">Nenhuma visualização no período.</p>
              )}
              <details className="rounded-lg border p-3">
                <summary className="cursor-pointer text-sm font-medium select-none">Ver dados por dia em tabela</summary>
                <div className="mt-3 max-h-96 overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Dia</TableHead>
                        <TableHead className="text-right">Visualizações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[...report.days].reverse().map((d) => (
                        <TableRow key={d.date}>
                          <TableCell className="capitalize">
                            {d.views > 0 ? <Link href={dayHref(d.date)} className="hover:underline">{formatDay(d.date, "long")}</Link> : formatDay(d.date, "long")}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">{formatNumber(d.views)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </details>
            </CardContent>
          </Card>

          {selectedDay && dayViews && <DayViews date={selectedDay} page={dayViews} closeHref={closeDayHref} />}

          <div className={report.top_advertisers.length > 0 ? "grid gap-6 xl:grid-cols-2" : "grid gap-6"}>
            <Card>
              <CardHeader>
                <CardTitle>Imóveis mais vistos</CardTitle>
                <CardDescription>Os 10 com mais visualizações no período.</CardDescription>
              </CardHeader>
              <CardContent>
                {report.top_properties.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nenhum imóvel visto no período.</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ref.</TableHead>
                        <TableHead>Imóvel</TableHead>
                        <TableHead className="text-right">Visualizações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.top_properties.map((p, i) => (
                        <TableRow key={p.property ?? `${p.reference_code}-${i}`}>
                          <TableCell className="font-mono text-xs">{p.reference_code || "—"}</TableCell>
                          <TableCell className="max-w-sm whitespace-normal">
                            {p.property ? (
                              <Link href={`/imoveis/${p.property}`} className="font-medium hover:underline">{p.title || "(sem título)"}</Link>
                            ) : (
                              <span className="text-muted-foreground">Imóveis excluídos (somados)</span>
                            )}
                            {p.advertiser_name && <p className="truncate text-xs text-muted-foreground">{p.advertiser_name}</p>}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">{formatNumber(p.views)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            {report.top_advertisers.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Imobiliárias mais vistas</CardTitle>
                  <CardDescription>Clique numa imobiliária para ver só os acessos dela.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Imobiliária</TableHead>
                        <TableHead className="text-right">Visualizações</TableHead>
                        <TableHead className="text-right">% do total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.top_advertisers.map((a) => (
                        <TableRow key={a.advertiser}>
                          <TableCell className="whitespace-normal">
                            <Link
                              href={`/acessos?${periodQuery}&advertiser=${a.advertiser}${params.portal ? `&portal=${params.portal}` : ""}`}
                              className="font-medium hover:underline"
                            >
                              {a.name || "(sem nome)"}
                            </Link>
                          </TableCell>
                          <TableCell className="text-right tabular-nums">{formatNumber(a.views)}</TableCell>
                          <TableCell className="text-right text-muted-foreground tabular-nums">
                            {report.total ? `${formatNumber(Math.round((a.views / report.total) * 1000) / 10)}%` : "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </>
  );
}
