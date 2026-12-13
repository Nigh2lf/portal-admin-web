"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Archive, ArchiveRestore } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Alterna a listagem entre os registros ativos e os excluídos (`?deleted=true`). */
export function DeletedFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const viewingDeleted = sp.get("deleted") === "true";

  const toggle = () => {
    const q = new URLSearchParams(sp.toString());
    if (viewingDeleted) q.delete("deleted");
    else q.set("deleted", "true");
    q.delete("page");
    router.push(`${pathname}?${q.toString()}`);
  };

  return (
    <Button type="button" variant={viewingDeleted ? "secondary" : "ghost"} onClick={toggle} aria-pressed={viewingDeleted}>
      {viewingDeleted ? <ArchiveRestore data-icon="inline-start" /> : <Archive data-icon="inline-start" />}
      {viewingDeleted ? "Ver ativos" : "Ver excluídos"}
    </Button>
  );
}
