"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Paginated } from "@/lib/api/types";

/** `anchor`: id para onde a página rola ao trocar de página (sem ele, volta ao topo). */
export function PaginationBar({ page, anchor }: { page: Pick<Paginated<unknown>, "count" | "page" | "total_pages" | "page_size">; anchor?: string }) {
  const pathname = usePathname();
  const sp = useSearchParams();
  const link = (p: number) => {
    const q = new URLSearchParams(sp.toString());
    q.set("page", String(p));
    return `${pathname}?${q.toString()}${anchor ? `#${anchor}` : ""}`;
  };
  const start = page.count === 0 ? 0 : (page.page - 1) * page.page_size + 1;
  const end = Math.min(page.count, page.page * page.page_size);
  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 text-sm text-muted-foreground sm:flex-row">
      <p>
        {start}–{end} de {page.count.toLocaleString("pt-BR")}
      </p>
      <div className="flex items-center gap-2">
        <Button asChild variant="outline" size="sm" disabled={page.page <= 1}>
          <Link href={link(Math.max(1, page.page - 1))} aria-disabled={page.page <= 1}>
            <ChevronLeft data-icon="inline-start" /> Anterior
          </Link>
        </Button>
        <span>
          Página {page.page} de {Math.max(1, page.total_pages)}
        </span>
        <Button asChild variant="outline" size="sm" disabled={page.page >= page.total_pages}>
          <Link href={link(Math.min(page.total_pages, page.page + 1))} aria-disabled={page.page >= page.total_pages}>
            Próxima <ChevronRight data-icon="inline-end" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
