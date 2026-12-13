"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError, apiFetch } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import type { ActionResult, ListParams, LookupOption } from "@/lib/api/types";
import { requireSession } from "@/lib/auth/session";
import { run } from "./helpers";

/**
 * Actions genéricas de CRUD. A autorização real é feita pela API por
 * `view_name`; aqui só garantimos sessão e revalidamos as rotas afetadas.
 */
export async function saveResource<T = Record<string, unknown>>(
  path: string,
  id: string | null,
  body: unknown,
  revalidate: string[] = [],
): Promise<ActionResult<T>> {
  await requireSession();
  const r = await run(
    () => (id ? resource.update<T>(path, id, body) : resource.create<T>(path, body)),
    id ? "Registro atualizado." : "Registro criado.",
  );
  if (r.ok) for (const p of revalidate) revalidatePath(p);
  return r;
}

export async function saveResourceMultipart<T = Record<string, unknown>>(
  path: string,
  id: string | null,
  form: FormData,
  revalidate: string[] = [],
): Promise<ActionResult<T>> {
  await requireSession();
  const r = await run(
    () => apiFetch<T>(`/${path}/${id ? `${id}/` : ""}`, { method: id ? "PATCH" : "POST", body: form }),
    id ? "Registro atualizado." : "Registro criado.",
  );
  if (r.ok) for (const p of revalidate) revalidatePath(p);
  return r;
}

export async function deleteResource(path: string, id: string, revalidate: string[] = []): Promise<ActionResult<void>> {
  await requireSession();
  const r = await run(() => resource.remove(path, id), "Registro excluído.");
  if (r.ok) for (const p of revalidate) revalidatePath(p);
  return r;
}

export async function searchLookup(path: string, params: ListParams = {}): Promise<LookupOption[]> {
  await requireSession();
  try {
    return await resource.lookup(path, params);
  } catch (e) {
    if (e instanceof ApiError) return [];
    throw e;
  }
}

export async function callApi<T = unknown>(path: string, method: "POST" | "DELETE" | "PATCH", body?: unknown, revalidate: string[] = []): Promise<ActionResult<T>> {
  await requireSession();
  const r = await run(() => apiFetch<T>(path, { method, body }));
  if (r.ok) for (const p of revalidate) revalidatePath(p);
  return r;
}

export async function goTo(href: string): Promise<never> {
  redirect(href);
}
