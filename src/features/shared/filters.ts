import "server-only";

import type { SelectFilter } from "@/components/data/toolbar";
import { resource } from "@/lib/api/resources";

/** Monta um filtro de `Toolbar` a partir de `GET /<recurso>/lookup/`; falha vira lista vazia. */
export async function lookupFilter(name: string, label: string, path: string): Promise<SelectFilter> {
  const options = await resource.lookup(path).catch(() => []);
  return { name, label, searchable: true, options: options.map((o) => ({ value: String(o.key), label: o.value })) };
}

export const portalSelectFilter = () => lookupFilter("portal", "Portal", "portals");
export const advertiserSelectFilter = () => lookupFilter("advertiser", "Anunciante", "advertisers");

/** Parâmetros de período aceitos pelas listagens de leads. */
export const PERIOD_FILTERS = ["created_at__gte", "created_at__lte"];
