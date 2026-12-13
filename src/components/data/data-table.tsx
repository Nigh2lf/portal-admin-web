import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { EmptyState } from "./empty-state";
import { SortLink } from "./sort-link";

export interface Column<T> {
  key: string;
  title: string;
  /** Campo aceito em `?ordering=`; ausente = não ordenável. */
  sortable?: string;
  className?: string;
  render?: (row: T) => React.ReactNode;
}

interface Props<T extends { id: string }> {
  columns: Column<T>[];
  rows: T[];
  currentOrdering?: string;
  empty?: { title: string; description?: string; action?: React.ReactNode };
  actions?: (row: T) => React.ReactNode;
}

/** Tabela server-rendered: ordenação e paginação via URL, ações por linha em client component. */
export function DataTable<T extends { id: string }>({ columns, rows, currentOrdering, empty, actions }: Props<T>) {
  if (!rows.length) {
    return <EmptyState title={empty?.title ?? "Nenhum registro encontrado"} description={empty?.description} action={empty?.action} />;
  }
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            {columns.map((c) => (
              <TableHead key={c.key} className={cn("whitespace-nowrap", c.className)}>
                {c.sortable ? <SortLink field={c.sortable} current={currentOrdering}>{c.title}</SortLink> : c.title}
              </TableHead>
            ))}
            {actions && <TableHead className="w-12 text-right"><span className="sr-only">Ações</span></TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((l) => (
            <TableRow key={l.id}>
              {columns.map((c) => (
                <TableCell key={c.key} className={cn("align-middle", c.className)}>
                  {c.render ? c.render(l) : String((l as Record<string, unknown>)[c.key] ?? "—")}
                </TableCell>
              ))}
              {actions && <TableCell className="text-right">{actions(l)}</TableCell>}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
