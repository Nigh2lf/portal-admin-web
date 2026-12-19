export type PropertyStatus = "DRAFT" | "PUBLISHED";
export type FeePeriod = "MONTHLY" | "YEARLY" | "ONE_TIME";

export interface PropertyListItem {
  id: string;
  reference_code: string;
  title: string;
  slug: string;
  status: PropertyStatus;
  is_active: boolean;
  ad_type: "NORMAL" | "FEATURED" | "SUPER_FEATURED";
  advertiser: string;
  advertiser_name: string;
  property_type: string;
  property_type_name: string;
  city: string;
  city_name: string;
  neighborhood: string | null;
  neighborhood_name: string | null;
  sale_price: string | null;
  rent_price: string | null;
  seasonal_rent_price: string | null;
  bedrooms: number;
  parking_spaces: number;
  cover_photo_url: string | null;
  /** Visualizações do detalhe no site ainda guardadas (só a página atual é contada). */
  views_count: number;
  updated_at: string;
}

/** Visualizações do detalhe do imóvel no site (`PropertyView`). */
export interface PropertyViewStats {
  total: number;
  last_30_days: number;
  last_viewed_at: string | null;
}

export interface Photo {
  id: string;
  image_url: string;
  thumbnail_url: string | null;
  sort_order: number;
  is_cover: boolean;
}

export interface Fee {
  id?: string;
  description: string;
  /** A API devolve número no detalhe e aceita string decimal na escrita. */
  amount: string | number;
  period: FeePeriod;
  notes: string;
}

export interface PropertyDetail {
  id: string;
  advertiser: string;
  advertiser_name: string;
  advertiser_portal: string;
  reference_code: string;
  slug: string;
  title: string;
  status: PropertyStatus;
  is_active: boolean;
  ad_type: "NORMAL" | "FEATURED" | "SUPER_FEATURED";
  property_type: string;
  property_type_name: string;
  city: string;
  city_name: string;
  state_code: string;
  neighborhood: string | null;
  neighborhood_name: string | null;
  custom_neighborhood_name: string;
  is_in_condominium: boolean;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking_spaces: number;
  built_area: string | null;
  total_area: string | null;
  description: string;
  sale_price: string | null;
  rent_price: string | null;
  seasonal_rent_price: string | null;
  published_at: string | null;
  features: string[];
  /** Nomes do feed XML sem par no catálogo: só leitura, a importação reescreve. */
  extra_features?: string[];
  extra_condominium_features?: string[];
  photos: Photo[];
  fees: Fee[];
  cover_photo_url: string | null;
  /** Só no GET do detalhe. */
  views?: PropertyViewStats | null;
  imported_at: string | null;
  legacy_id: number | null;
  created_at: string;
  updated_at: string;
}

export const PROPERTY_STATUS: Array<{ value: PropertyStatus; label: string }> = [
  { value: "DRAFT", label: "Rascunho" },
  { value: "PUBLISHED", label: "Publicado" },
];

export const FEE_PERIODS: Array<{ value: FeePeriod; label: string }> = [
  { value: "MONTHLY", label: "Mensal" },
  { value: "YEARLY", label: "Anual" },
  { value: "ONE_TIME", label: "Única" },
];

export const PERIOD_LABEL: Record<FeePeriod, string> = { MONTHLY: "Mensal", YEARLY: "Anual", ONE_TIME: "Única" };

export type AdType = "NORMAL" | "FEATURED" | "SUPER_FEATURED";
export const AD_TYPES: Array<{ value: AdType; label: string; description: string }> = [
  { value: "NORMAL", label: "Normal", description: "Ordem padrão na listagem." },
  { value: "FEATURED", label: "Destaque", description: "Aparece antes dos normais e na home. Conta no limite do plano." },
  { value: "SUPER_FEATURED", label: "Superdestaque", description: "Aparece antes de todos. Conta no limite do plano." },
];
