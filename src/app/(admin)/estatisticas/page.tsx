import { AlertCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { StatsFilters } from "@/features/advertiser-stats/stats-filters";
import { StatsTable } from "@/features/advertiser-stats/stats-table";
import type { AdvertiserStatsSummary } from "@/features/advertiser-stats/types";
import { lookupFilter } from "@/features/shared/filters";
import { ApiError, apiFetch } from "@/lib/api/client";
import { buildQuery } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Estatísticas" };

const FILTERS = ["start", "end", "portal"] as const;

export default async function AdvertiserStatsPage({ searchParams }: PageProps<"/estatisticas">) {
  const session = await requirePermission("advertiser_stats");
  const sp = await searchParams;
  const params: Record<string, string> = {};
  for (const key of FILTERS) {
    const v = sp[key];
    const value = Array.isArray(v) ? v[0] : v;
    if (value) params[key] = value;
  }

  const [result, portals] = await Promise.all([
    apiFetch<AdvertiserStatsSummary>(`/advertiser-stats/${buildQuery(params)}`).then(
      (data) => ({ data, error: null }),
      (e: unknown) => {
        if (e instanceof ApiError && e.status === 400) {
          return { data: null, error: Object.values(e.errors ?? {}).flat()[0] ?? e.message };
        }
        throw e;
      },
    ),
    lookupFilter("portal", "Portal", "portals"),
  ]);
  const summary = result.data;

  return (
    <>
      <PageHeader
        title="Estatísticas"
        description="Contatos que cada imobiliária recebeu pelo site no período e envio do relatório por e-mail. Imóveis contam os ativos hoje."
        crumbs={[{ label: "Anunciantes", href: "/anunciantes" }, { label: "Estatísticas" }]}
      />
      <StatsFilters start={summary?.start ?? params.start ?? ""} end={summary?.end ?? params.end ?? ""} portals={portals.options} />
      {!summary ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Período inválido</AlertTitle>
          <AlertDescription>{result.error}</AlertDescription>
        </Alert>
      ) : (
        <StatsTable
          key={`${summary.start}:${summary.end}:${params.portal ?? ""}`}
          summary={summary}
          canSend={hasPermission(session, "advertiser_stats", "create")}
        />
      )}
    </>
  );
}
