import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ClearCache } from "@/features/cache/clear-cache";
import type { CacheCleanup, CacheStatus } from "@/features/cache/types";
import { apiFetch } from "@/lib/api/client";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Cache do site" };

function Target({ item, scopes }: { item: CacheCleanup; scopes: CacheStatus["scopes"] }) {
  if (item.items.length) return <>Imóvel {item.items[item.items.length - 1]}</>;
  const names = item.scopes.length ? item.scopes.map((s) => scopes.find((e) => e.value === s)?.label.split(" (")[0] ?? s).join(", ") : "Tudo";
  return <>{names}</>;
}

export default async function CachePage() {
  const session = await requirePermission("public_cache");
  const status = await apiFetch<CacheStatus>("/public-cache/");
  const portalName = (slug: string) => status.portals.find((p) => p.slug === slug)?.name ?? slug;

  return (
    <>
      <PageHeader
        title="Cache do site"
        description="O cache se renova sozinho quando um dado muda. Use esta tela quando algo não atualizou no site."
        crumbs={[{ label: "Cache do site" }]}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Limpar cache</CardTitle>
            <CardDescription>Limpa o cache da API e avisa o site para buscar os dados novos.</CardDescription>
          </CardHeader>
          <CardContent>
            {hasPermission(session, "public_cache", "create") ? (
              <ClearCache portals={status.portals} scopes={status.scopes} />
            ) : (
              <p className="text-sm text-muted-foreground">Seu perfil pode ver esta tela, mas não limpar o cache.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Situação</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Cache da API</dt>
                <dd>{status.enabled ? <Badge variant="secondary">Ligado</Badge> : <Badge variant="destructive">Desligado</Badge>}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Armazenamento</dt>
                <dd className="font-mono text-xs">{status.backend}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Aviso ao site</dt>
                <dd>{status.site_configured ? <Badge variant="secondary">Configurado</Badge> : <Badge variant="destructive">Sem URL</Badge>}</dd>
              </div>
            </dl>
            {status.backend === "LocMemCache" && (
              <p className="mt-4 text-xs text-muted-foreground">
                O cache fica na memória de cada processo da API. Com mais de uma instância rodando, troque para Redis.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Últimas limpezas</CardTitle>
          <CardDescription>Manuais e de importações. O histórico recomeça a cada deploy da API.</CardDescription>
        </CardHeader>
        <CardContent>
          {status.history.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma limpeza registrada desde o último deploy.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Quando</TableHead>
                  <TableHead>Quem</TableHead>
                  <TableHead>Portal</TableHead>
                  <TableHead>O que</TableHead>
                  <TableHead>Site</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {status.history.map((h) => (
                  <TableRow key={`${h.at}-${h.user}`}>
                    <TableCell className="whitespace-nowrap">{formatDate(h.at, true)}</TableCell>
                    <TableCell>{h.origin === "batch" ? <Badge variant="outline">Importação</Badge> : h.user}</TableCell>
                    <TableCell>{h.portal ? portalName(h.portal) : "Todos"}</TableCell>
                    <TableCell>
                      <Target item={h} scopes={status.scopes} />
                    </TableCell>
                    <TableCell>
                      {h.site_ok === null ? (
                        <span className="text-muted-foreground">—</span>
                      ) : h.site_ok ? (
                        <Badge variant="secondary">Atualizado</Badge>
                      ) : (
                        <Badge variant="destructive" title={h.site_error}>
                          Falhou
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}
