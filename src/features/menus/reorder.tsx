"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { callApi } from "@/lib/actions/crud";

/** Botões ↑/↓ que reenviam a ordem completa do portal para `portal-menu-items/reorder/`. */
export function ReorderButtons({ ids, index }: { ids: string[]; index: number }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const move = (delta: number) =>
    start(async () => {
      const target = index + delta;
      if (target < 0 || target >= ids.length) return;
      const reordered = [...ids];
      [reordered[index], reordered[target]] = [reordered[target]!, reordered[index]!];
      const r = await callApi("/portal-menu-items/reorder/", "POST", { ids: reordered }, ["/menus"]);
      if (r.ok) router.refresh();
      else toast.error(r.message ?? "Não foi possível reordenar.");
    });
  return (
    <span className="inline-flex gap-1">
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Mover para cima" disabled={pending || index === 0} onClick={() => move(-1)}>
        <ArrowUp />
      </Button>
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Mover para baixo" disabled={pending || index === ids.length - 1} onClick={() => move(1)}>
        <ArrowDown />
      </Button>
    </span>
  );
}
