import Link from "next/link";
import { X } from "lucide-react";
import { PaginationBar } from "@/components/data/pagination-bar";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Paginated } from "@/lib/api/types";
import { formatNumber } from "@/lib/utils/format";
import { formatDay, formatTime, type PropertyViewItem } from "./types";

/** Cada acesso do dia clicado no gráfico, paginado, com os mesmos filtros da tela. */
export function DayViews({ date, page, closeHref }: { date: string; page: Paginated<PropertyViewItem>; closeHref: string }) {
  return (
    <Card id="acessos-do-dia" className="scroll-mt-6">
      <CardHeader>
        <CardTitle>Acessos de {formatDay(date, "long")}</CardTitle>
        <CardDescription>
          {formatNumber(page.count)} {page.count === 1 ? "acesso" : "acessos"}, do mais recente para o mais antigo. Horários de Brasília.
        </CardDescription>
        <CardAction>
          <Button asChild variant="ghost" size="sm">
            <Link href={closeHref} scroll={false}>
              <X data-icon="inline-start" /> Fechar
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {page.results.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Nenhum acesso neste dia.</p>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Hora</TableHead>
                  <TableHead>Imóvel</TableHead>
                  <TableHead>Imobiliária</TableHead>
                  <TableHead>Portal</TableHead>
                  <TableHead>IP</TableHead>
                  <TableHead>Dispositivo</TableHead>
                  <TableHead>Origem</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {page.results.map((v) => (
                  <TableRow key={v.id}>
                    <TableCell className="tabular-nums">{formatTime(v.created_at)}</TableCell>
                    <TableCell className="max-w-xs whitespace-normal">
                      <span className="font-mono text-xs">{v.property_reference_code || "—"}</span>
                      {v.property ? (
                        <Link href={`/imoveis/${v.property}`} className="block truncate text-sm hover:underline">
                          {v.property_title || "(sem título)"}
                        </Link>
                      ) : (
                        <span className="block text-sm text-muted-foreground">Imóvel excluído</span>
                      )}
                    </TableCell>
                    <TableCell className="max-w-48 truncate">{v.advertiser_name}</TableCell>
                    <TableCell>{v.portal_name}</TableCell>
                    <TableCell className="font-mono text-xs">{v.ip_address ?? "—"}</TableCell>
                    <TableCell>{v.is_mobile ? "Celular" : "Computador"}</TableCell>
                    <TableCell className="max-w-56 truncate text-xs text-muted-foreground" title={v.referer || undefined}>
                      {v.referer || "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <PaginationBar page={page} anchor="acessos-do-dia" />
          </>
        )}
      </CardContent>
    </Card>
  );
}
