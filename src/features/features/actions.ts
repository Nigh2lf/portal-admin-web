"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api/client";
import type { ActionResult } from "@/lib/api/types";
import { run } from "@/lib/actions/helpers";
import { requireSession } from "@/lib/auth/session";

interface LinkResult {
  feature: string;
  feature_name: string;
  alias: string;
  properties_linked: number;
}

/** Aceita um nome rejeitado como sinônimo de uma característica do catálogo. */
export async function linkRejectedFeature(rejectedId: string, featureId: string): Promise<ActionResult<LinkResult>> {
  await requireSession();
  const r = await run(() => apiFetch<LinkResult>(`/rejected-features/${rejectedId}/link/`, { method: "POST", body: { feature: featureId } }));
  if (r.ok) revalidatePath("/caracteristicas");
  return r;
}

/** Refaz a lista de rejeitadas a partir dos imóveis (a importação já faz isso ao terminar). */
export async function refreshRejectedFeatures(): Promise<ActionResult<{ total: number }>> {
  await requireSession();
  const r = await run(() => apiFetch<{ total: number }>("/rejected-features/refresh/", { method: "POST" }));
  if (r.ok) revalidatePath("/caracteristicas");
  return r;
}
