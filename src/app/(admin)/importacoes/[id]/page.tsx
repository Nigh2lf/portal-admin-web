import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/data/status-badge";
import { PageHeader } from "@/components/layout/page-header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DeleteButton } from "@/features/shared/delete-button";
import { DetailList, DetailSection } from "@/features/shared/detail";
import { formatDuration } from "@/features/imports/format";
import { StatCard } from "@/features/imports/stat-card";
import { RunStatusBadge } from "@/features/imports/status-badges";
import type { ImportDetail } from "@/features/imports/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate, formatNumber } from "@/lib/utils/format";

export const metadata = { title: "Importação XML" };

export default async function ImportPage({
  params,
}: PageProps<"/importacoes/[id]">) {
  const session = await requirePermission("xml_import_run");
  const { id } = await params;
  const i = await resource
    .get<ImportDetail>("xml-import-runs", id)
    .catch((e) => {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    });
  if (!i) notFound();

  // A execução fica dentro do seu lote; sem lote, nas execuções avulsas.
  const parent = i.batch
    ? {
        label: `Lote de ${formatDate(i.batch_started_at, true)}`,
        href: `/importacoes/lotes/${i.batch}`,
      }
    : { label: "Execuções avulsas", href: "/importacoes/avulsas" };

  return (
    <>
      <PageHeader
        title={`Importação de ${i.advertiser_name}`}
        description={`Iniciada em ${formatDate(i.started_at, true)}`}
        crumbs={[
          { label: "Importações XML", href: "/importacoes" },
          parent,
          { label: i.advertiser_name },
        ]}
        actions={
          hasPermission(session, "xml_import_run", "delete") && (
            <DeleteButton
              resource="xml-import-runs"
              id={i.id}
              label="esta importação"
              backHref={parent.href}
              description="Os erros vinculados permanecem registrados, mas deixam de apontar para esta execução."
            />
          )
        }
      />
      <div className="flex flex-col gap-6">
        <DetailSection title="Resumo">
          <DetailList
            items={[
              { label: "Anunciante", value: i.advertiser_name },
              { label: "Status", value: <RunStatusBadge status={i.status} /> },
              { label: "Motivo", value: i.error_message || "—" },
              { label: "Início", value: formatDate(i.started_at, true) },
              { label: "Término", value: formatDate(i.finished_at, true) },
              {
                label: "Duração",
                value: formatDuration(i.started_at, i.finished_at),
              },
              {
                label: "Relatório por e-mail",
                value: (
                  <StatusBadge
                    active={i.report_email_sent}
                    labels={["Enviado", "Não enviado"]}
                  />
                ),
              },
            ]}
          />
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <StatCard label="Imóveis no XML" value={i.total_properties} />
            <StatCard
              label="Válidos"
              value={i.valid_properties}
              className="text-success"
            />
            <StatCard
              label="Inválidos"
              value={i.invalid_properties}
              className={i.invalid_properties > 0 ? "text-destructive" : ""}
            />
          </div>
        </DetailSection>

        <section className="overflow-hidden rounded-xl border bg-card">
          <header className="border-b p-5">
            <h2 className="font-semibold">Erros da importação</h2>
            <p className="text-sm text-muted-foreground">
              {i.errors.length === 0
                ? "Nenhum erro registrado nesta execução."
                : `${formatNumber(i.errors.length)} registro(s) com problema.`}
            </p>
          </header>
          {i.errors.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="whitespace-nowrap">Quando</TableHead>
                  <TableHead className="whitespace-nowrap">
                    Referência
                  </TableHead>
                  <TableHead>Mensagem</TableHead>
                  <TableHead>Dados recebidos</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {i.errors.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="whitespace-nowrap align-top text-muted-foreground">
                      {formatDate(e.created_at, true)}
                    </TableCell>
                    <TableCell className="align-top font-mono text-xs">
                      {e.property_reference_code || "—"}
                    </TableCell>
                    <TableCell className="align-top break-words">
                      {e.message}
                    </TableCell>
                    <TableCell className="align-top">
                      {e.payload ? (
                        <details>
                          <summary className="cursor-pointer text-xs text-primary hover:underline">
                            Ver payload
                          </summary>
                          <pre className="mt-2 max-h-64 max-w-md overflow-auto rounded bg-muted p-2 text-xs whitespace-pre-wrap break-all">
                            {e.payload}
                          </pre>
                        </details>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </section>

        <DetailSection title="Dados técnicos">
          <DetailList
            items={[
              { label: "ID legado", value: i.legacy_id },
              {
                label: "Registrada em",
                value: formatDate(i.created_at, true),
              },
              {
                label: "Atualizada em",
                value: formatDate(i.updated_at, true),
              },
            ]}
          />
        </DetailSection>
      </div>
    </>
  );
}
