"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { Column } from "./data-table";
import { EmptyState } from "./empty-state";

export type SortValue = string | number | boolean | null | undefined;

export interface ClientColumn<T> extends Column<T> {
  /** Valor usado na ordenação no navegador; ausente = coluna não ordenável. */
  sortValue?: (row: T) => SortValue;
}

export interface ClientSort {
  key: string;
  desc: boolean;
}

interface Props<T extends { id: string }> {
  columns: ClientColumn<T>[];
  rows: T[];
  /** Ordenação inicial; sem ela, as linhas ficam na ordem recebida. */
  initialSort?: ClientSort;
  empty?: { title: string; description?: string; action?: React.ReactNode };
  actions?: (row: T) => React.ReactNode;
}

const collator = new Intl.Collator("pt-BR", { numeric: true, sensitivity: "base" });

const isEmpty = (v: SortValue) => v === null || v === undefined || v === "";

/** Compara dois valores já preenchidos: texto em ordem do português, o resto como número. */
function compare(a: SortValue, b: SortValue) {
  if (typeof a === "string" && typeof b === "string") return collator.compare(a, b);
  return Number(a) - Number(b);
}

/**
 * Tabela com todas as linhas já carregadas: a ordenação é feita no navegador, sem nova
 * busca na API. Clique no título alterna crescente → decrescente → ordem recebida.
 * Vazios ficam sempre no fim.
 */
export function ClientDataTable<T extends { id: string }>({ columns, rows, initialSort, empty, actions }: Props<T>) {
  const [sort, setSort] = useState<ClientSort | null>(initialSort ?? null);

  const sorted = useMemo(() => {
    const column = sort && columns.find((c) => c.key === sort.key);
    if (!sort || !column?.sortValue) return rows;
    const value = column.sortValue;
    const direction = sort.desc ? -1 : 1;
    return rows
      .map((row, index) => ({ row, index, value: value(row) }))
      .sort((a, b) => {
        const emptyA = isEmpty(a.value);
        const emptyB = isEmpty(b.value);
        // Vazios no fim nas duas direções; empate mantém a ordem recebida.
        if (emptyA || emptyB) return emptyA === emptyB ? a.index - b.index : emptyA ? 1 : -1;
        return compare(a.value, b.value) * direction || a.index - b.index;
      })
      .map((item) => item.row);
  }, [rows, columns, sort]);

  function toggle(key: string) {
    setSort((current) => {
      if (current?.key !== key) return { key, desc: false };
      return current.desc ? null : { key, desc: true };
    });
  }

  if (!rows.length) {
    return <EmptyState title={empty?.title ?? "Nenhum registro encontrado"} description={empty?.description} action={empty?.action} />;
  }
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            {columns.map((c) => {
              const active = sort?.key === c.key;
              const Icon = active ? (sort.desc ? ArrowDown : ArrowUp) : ArrowUpDown;
              return (
                <TableHead
                  key={c.key}
                  className={cn("whitespace-nowrap", c.className)}
                  aria-sort={active ? (sort.desc ? "descending" : "ascending") : undefined}
                >
                  {c.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggle(c.key)}
                      className="inline-flex items-center gap-1 hover:text-foreground"
                    >
                      {c.title}
                      <Icon className="size-3.5 opacity-60" aria-hidden />
                    </button>
                  ) : (
                    c.title
                  )}
                </TableHead>
              );
            })}
            {actions && <TableHead className="w-12 text-right"><span className="sr-only">Ações</span></TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((l) => (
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
