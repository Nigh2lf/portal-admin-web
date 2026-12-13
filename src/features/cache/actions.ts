"use server";

import { revalidatePath } from "next/cache";
import { run } from "@/lib/actions/helpers";
import { apiFetch } from "@/lib/api/client";
import type { ActionResult } from "@/lib/api/types";
import { requireSession } from "@/lib/auth/session";
import type { CleanupRequest, CleanupResult } from "./types";

export async function clearCache(request: CleanupRequest): Promise<ActionResult<CleanupResult>> {
  await requireSession();
  const r = await run(
    () => apiFetch<CleanupResult>("/public-cache/invalidate/", { method: "POST", body: request }),
    "Cache limpo.",
  );
  if (r.ok) revalidatePath("/cache");
  return r;
}
