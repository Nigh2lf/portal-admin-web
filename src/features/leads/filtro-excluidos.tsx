"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Archive, ArchiveRestore } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Alterna a listagem entre os registros ativos e os excluídos (`?deleted=true`). */
export function FiltroExcluidos() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const vendoExcluidos = sp.get("deleted") === "true";

  const alternar = () => {
    const q = new URLSearchParams(sp.toString());
    if (vendoExcluidos) q.delete("deleted");
    else q.set("deleted", "true");
    q.delete("page");
    router.push(`${pathname}?${q.toString()}`);
  };

  return (
    <Button type="button" variant={vendoExcluidos ? "secondary" : "ghost"} onClick={alternar} aria-pressed={vendoExcluidos}>
      {vendoExcluidos ? <ArchiveRestore data-icon="inline-start" /> : <Archive data-icon="inline-start" />}
      {vendoExcluidos ? "Ver ativos" : "Ver excluídos"}
    </Button>
  );
}
