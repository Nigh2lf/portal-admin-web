"use server";

import { revalidatePath } from "next/cache";
import { run } from "@/lib/actions/helpers";
import { API_BASE_URL, apiFetch } from "@/lib/api/client";
import type { ActionResult } from "@/lib/api/types";
import { requireSession } from "@/lib/auth/session";
import type { Photo } from "./types";

/** Ações de fotos do imóvel; todas devolvem a lista completa e atualizada de fotos. */

const API_ORIGIN = new URL(API_BASE_URL).origin;

/**
 * Os endpoints de fotos devolvem `image_url` relativa (`/media/...`), diferente do detalhe
 * do imóvel (absoluta). Normaliza para o navegador não resolver contra o host do admin.
 */
function absolutize(photos: Photo[]): Photo[] {
  const abs = (u: string | null) => (u && u.startsWith("/") ? `${API_ORIGIN}${u}` : u);
  return photos.map((f) => ({ ...f, image_url: abs(f.image_url) ?? f.image_url, thumbnail_url: abs(f.thumbnail_url) }));
}

async function photosApi(path: string, init: Parameters<typeof apiFetch>[1]): Promise<Photo[]> {
  return absolutize(await apiFetch<Photo[]>(path, init));
}

function revalidate(id: string) {
  revalidatePath("/imoveis");
  revalidatePath(`/imoveis/${id}`);
  revalidatePath(`/imoveis/${id}/fotos`);
}

/** `POST properties/{id}/photos/` multipart com uma ou mais partes `images`. */
export async function sendPhotos(id: string, form: FormData): Promise<ActionResult<Photo[]>> {
  await requireSession();
  const files = form.getAll("images").filter((f) => f instanceof File && f.size > 0);
  if (!files.length) return { ok: false, message: "Selecione ao menos uma imagem." };
  const fd = new FormData();
  for (const f of files) fd.append("images", f);
  const r = await run(() => photosApi(`/properties/${id}/photos/`, { method: "POST", body: fd }), `${files.length} foto(s) enviada(s).`);
  if (r.ok) revalidate(id);
  return r;
}

export async function deletePhoto(id: string, photoId: string): Promise<ActionResult<Photo[]>> {
  await requireSession();
  const r = await run(() => photosApi(`/properties/${id}/photos/${photoId}/`, { method: "DELETE" }), "Foto excluída.");
  if (r.ok) revalidate(id);
  return r;
}

export async function setCover(id: string, photoId: string): Promise<ActionResult<Photo[]>> {
  await requireSession();
  const r = await run(() => photosApi(`/properties/${id}/photos/${photoId}/cover/`, { method: "POST" }), "Capa definida.");
  if (r.ok) revalidate(id);
  return r;
}

export async function reorderPhotos(id: string, ids: string[]): Promise<ActionResult<Photo[]>> {
  await requireSession();
  const r = await run(() => photosApi(`/properties/${id}/photos/reorder/`, { method: "POST", body: { ids } }), "Ordem atualizada.");
  if (r.ok) revalidate(id);
  return r;
}
