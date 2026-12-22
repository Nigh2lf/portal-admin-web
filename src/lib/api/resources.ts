import "server-only";

import { apiFetch } from "./client";
import type { ListParams, LookupOption, Paginated } from "./types";

export function buildQuery(params: ListParams = {}) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    q.set(k, String(v));
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}

/** Maior `page_size` aceito pela API (`StandardPagination.max_page_size`). */
const MAX_PAGE_SIZE = 100;

/** CRUD genérico sobre um recurso da API (`/api/v1/<recurso>/`). */
export const resource = {
  list: <T>(path: string, params?: ListParams) => apiFetch<Paginated<T>>(`/${path}/${buildQuery(params)}`),
  get: <T>(path: string, id: string) => apiFetch<T>(`/${path}/${id}/`),
  create: <T>(path: string, body: unknown) => apiFetch<T>(`/${path}/`, { method: "POST", body }),
  update: <T>(path: string, id: string, body: unknown, partial = true) =>
    apiFetch<T>(`/${path}/${id}/`, { method: partial ? "PATCH" : "PUT", body }),
  remove: (path: string, id: string) => apiFetch<void>(`/${path}/${id}/`, { method: "DELETE" }),
  lookup: (path: string, params?: ListParams) => apiFetch<LookupOption[]>(`/${path}/lookup/${buildQuery(params)}`),
  /**
   * Todas as linhas de uma listagem, juntando as páginas (a API limita a 100 por página).
   * Para telas que mostram tudo de uma vez; não use em listagens que crescem sem limite.
   */
  listAll: async <T>(path: string, params: ListParams = {}) => {
    const query = { ...params, page_size: MAX_PAGE_SIZE };
    const first = await apiFetch<Paginated<T>>(`/${path}/${buildQuery({ ...query, page: 1 })}`);
    const rest = await Promise.all(
      Array.from({ length: Math.max(first.total_pages - 1, 0) }, (_, i) =>
        apiFetch<Paginated<T>>(`/${path}/${buildQuery({ ...query, page: i + 2 })}`),
      ),
    );
    return [first, ...rest].flatMap((p) => p.results);
  },
};

/** Lê `searchParams` de uma página de listagem e devolve `ListParams`. */
export function listParamsFrom(
  sp: Record<string, string | string[] | undefined>,
  filters: string[] = [],
  defaults: ListParams = {},
): ListParams {
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const out: ListParams = { ...defaults, page: Number(first(sp.page) ?? 1) || 1, page_size: Number(first(sp.page_size) ?? 20) || 20 };
  if (first(sp.search)) out.search = first(sp.search);
  if (first(sp.ordering)) out.ordering = first(sp.ordering);
  for (const f of filters) if (first(sp[f])) out[f] = first(sp[f]);
  return out;
}
