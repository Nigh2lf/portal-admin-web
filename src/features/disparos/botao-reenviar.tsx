"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { chamarApi } from "@/lib/actions/crud";
import type { DisparoDetalhe } from "./types";

interface Props {
  id: string;
  /** Rotas a revalidar além de `/disparos` (ex.: o detalhe do lead). */
  revalidar?: string[];
  compacto?: boolean;
}

/** Refaz o envio de um disparo (`POST /dispatches/{id}/resend/`) e mostra o resultado. */
export function BotaoReenviar({ id, revalidar = [], compacto = false }: Props) {
  const [pending, start] = useTransition();
  const router = useRouter();

  const reenviar = () =>
    start(async () => {
      const r = await chamarApi<DisparoDetalhe>(`/dispatches/${id}/resend/`, "POST", undefined, ["/disparos", `/disparos/${id}`, ...revalidar]);
      if (!r.ok) toast.error(r.message ?? "Não foi possível reenviar.");
      else if (r.data?.status === "SENT") toast.success("Reenviado.");
      else toast.error("O reenvio falhou. Veja a resposta do provedor no disparo.");
      router.refresh();
    });

  return (
    <Button type="button" variant="outline" size={compacto ? "sm" : "default"} onClick={reenviar} disabled={pending}>
      <Send data-icon="inline-start" /> {pending ? "Reenviando…" : "Reenviar"}
    </Button>
  );
}
