import { DataTable } from "@/components/data/data-table";
import { RUN_COLUMNS, runActions } from "./run-columns";
import type { ImportListItem } from "./types";

interface Props {
  runs: ImportListItem[];
  ordering?: string;
  canDelete: boolean;
  /** Página que a exclusão de uma execução revalida. */
  revalidatePath: string;
  empty: { title: string; description?: string };
}

/** Execuções da importação, paginadas e ordenadas pela API (`?ordering=`). */
export function RunsTable({ runs, ordering, canDelete, revalidatePath, empty }: Props) {
  return (
    <DataTable
      rows={runs}
      currentOrdering={ordering}
      columns={RUN_COLUMNS}
      actions={(r) => runActions(r, canDelete, revalidatePath)}
      empty={empty}
    />
  );
}
