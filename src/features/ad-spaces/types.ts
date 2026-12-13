export type AdSpaceSitePage = "HOME" | "SEARCH" | "PROPERTY";
export type AdSpaceType = "POPUP" | "HORIZONTAL" | "SIDEBAR";

export interface AdSpaceListItem {
  id: string;
  code: string;
  name: string;
  page: AdSpaceSitePage;
  kind: AdSpaceType;
  width: number;
  height: number;
  /** Decimal como string ou `null`. */
  monthly_price: string | null;
  is_active: boolean;
  created_at: string;
}

export interface AdSpaceDetail extends AdSpaceListItem {
  notes: string;
  legacy_id: number | null;
  updated_at: string;
}

export const PAGES: Array<{ value: AdSpaceSitePage; label: string }> = [
  { value: "HOME", label: "Home" },
  { value: "SEARCH", label: "Lista de imóveis" },
  { value: "PROPERTY", label: "Detalhe do imóvel" },
];

export const TYPES: Array<{ value: AdSpaceType; label: string }> = [
  { value: "POPUP", label: "Pop-up" },
  { value: "HORIZONTAL", label: "Banner horizontal" },
  { value: "SIDEBAR", label: "Banner lateral" },
];

export const PAGE_LABEL = Object.fromEntries(PAGES.map((p) => [p.value, p.label])) as Record<AdSpaceSitePage, string>;
export const TYPE_LABEL = Object.fromEntries(TYPES.map((t) => [t.value, t.label])) as Record<AdSpaceType, string>;
