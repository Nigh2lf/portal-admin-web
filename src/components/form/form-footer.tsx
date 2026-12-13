"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export function FormFooter({ backHref, saving, label = "Salvar" }: { backHref: string; saving: boolean; label?: string }) {
  return (
    <div className="flex items-center justify-end gap-2 border-t pt-4">
      <Button asChild variant="ghost" type="button">
        <Link href={backHref}>Cancelar</Link>
      </Button>
      <Button type="submit" disabled={saving}>
        {saving ? "Salvando…" : label}
      </Button>
    </div>
  );
}
