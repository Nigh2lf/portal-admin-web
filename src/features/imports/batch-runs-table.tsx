"use client";

import { ClientDataTable } from "@/components/data/client-data-table";
import { RUN_COLUMNS, runActions } from "./run-columns";
import type { ImportListItem } from "./types";

interface Props {
  runs: ImportListItem[];
  canDelete: boolean;
  /** Página que a exclusão de uma execução revalida. */
  revalidatePath: string;
  empty: { title: string; description?: string };
}

/**
 * Todas as execuções de um lote, sem paginação. A ordenação é feita no navegador, sem
 * buscar de novo na API, e se mantém quando a página atualiza durante o lote.
 */
export function BatchRunsTable({ runs, canDelete, revalidatePath, empty }: Props) {
  return (
    <ClientDataTable
      rows={runs}
      columns={RUN_COLUMNS}
      initialSort={{ key: "advertiser_name", desc: false }}
      actions={(r) => runActions(r, canDelete, revalidatePath)}
      empty={empty}
    />
  );
}
