"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Link2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { errorMessage } from "@/components/form/helpers";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/form/combobox";
import type { LookupOption } from "@/lib/api/types";
import { linkRejectedFeature, refreshRejectedFeatures } from "./actions";

/** Escolhe a característica do catálogo que passa a responder pelo nome rejeitado. */
export function LinkRejectedFeature({ id, name, options }: { id: string; name: string; options: LookupOption[] }) {
  const router = useRouter();
  const [featureId, setFeatureId] = useState("");
  const [pending, startTransition] = useTransition();

  const link = () =>
    startTransition(async () => {
      const r = await linkRejectedFeature(id, featureId);
      if (!r.ok) {
        // O motivo vem no campo `feature` (escopo diferente, nome já usado por outra).
        toast.error(r.errors?.feature?.join(" ") ?? errorMessage(r));
        return;
      }
      const total = r.data?.properties_linked ?? 0;
      toast.success(`"${name}" agora é aceito como "${r.data?.feature_name}" (${total} ${total === 1 ? "imóvel vinculado" : "imóveis vinculados"}).`);
      router.refresh();
    });

  return (
    <div className="flex items-center justify-end gap-2">
      <Combobox
        options={options.map((o) => ({ value: String(o.key), label: o.value }))}
        value={featureId || null}
        onChange={(v) => setFeatureId(v ?? "")}
        placeholder="Vincular a…"
        searchPlaceholder="Buscar característica…"
        allowEmpty={false}
        disabled={pending}
        aria-label={`Característica do catálogo para ${name}`}
        className="w-56"
      />
      <Button type="button" size="sm" onClick={link} disabled={!featureId || pending}>
        <Link2 data-icon="inline-start" /> {pending ? "Vinculando…" : "Aceitar"}
      </Button>
    </div>
  );
}

export function RefreshRejectedFeatures() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const refresh = () =>
    startTransition(async () => {
      const r = await refreshRejectedFeatures();
      if (!r.ok) {
        toast.error(errorMessage(r));
        return;
      }
      toast.success("Lista atualizada.");
      router.refresh();
    });

  return (
    <Button type="button" variant="outline" onClick={refresh} disabled={pending}>
      <RefreshCw data-icon="inline-start" /> {pending ? "Atualizando…" : "Atualizar lista"}
    </Button>
  );
}
