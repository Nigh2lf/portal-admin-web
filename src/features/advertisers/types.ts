import type { RunStatus } from "@/features/imports/types";

export type AdvertiserType = "OWNER" | "BROKER" | "AGENCY";

/** Situação na importação XML do cron (anotação `xml_import_status` da API). */
export type XmlImportStatus = "ACTIVE" | "NOT_PUBLISHED" | "INACTIVE" | "NO_XML";

export interface AdvertiserListItem {
  id: string;
  name: string;
  slug: string;
  type: AdvertiserType;
  email: string;
  phone: string;
  plan: string;
  plan_name: string;
  portal: string;
  portal_name: string;
  is_published: boolean;
  properties_count?: number;
  xml_import_status: XmlImportStatus;
  /** Resultado da execução mais recente; `null` quando nunca importou. */
  last_run_status: RunStatus | null;
  last_run_at: string | null;
  created_at: string;
}

export interface IntegrationDetail {
  id: string;
  integrator: string | null;
  integrator_name: string | null;
  xml_url: string;
  save_all_images: boolean;
  skip_thumbnails: boolean;
  is_active: boolean;
  last_imported_at: string | null;
  has_vista_credentials: boolean;
}

export interface AdvertiserDetail {
  id: string;
  user: string | null;
  user_email: string | null;
  portal: string;
  portal_name: string;
  plan: string;
  plan_name: string;
  type: AdvertiserType;
  name: string;
  slug: string;
  document: string;
  email: string;
  phone: string;
  phone_secondary: string;
  whatsapp: string;
  website: string;
  address: string;
  logo_url: string | null;
  creci: string;
  contact_name: string;
  responsible_broker: string;
  notes: string;
  coupon: string;
  is_published: boolean;
  accepted_terms_at: string | null;
  notify_by_email: boolean;
  has_hotsite: boolean;
  has_realtor_page: boolean;
  receives_property_requests: boolean;
  property_limit: number | null;
  photo_limit: number | null;
  featured_limit: number | null;
  super_featured_limit: number | null;
  integration: IntegrationDetail | null;
  cities: string[];
  properties_count: number;
  legacy_id: number | null;
  created_at: string;
  updated_at: string;
}

export const ADVERTISER_TYPES: Array<{ value: AdvertiserType; label: string; description: string }> = [
  { value: "OWNER", label: "Proprietário", description: "Pessoa física anunciando o próprio imóvel." },
  { value: "BROKER", label: "Corretor", description: "Corretor autônomo com CRECI." },
  { value: "AGENCY", label: "Imobiliária", description: "Empresa com equipe e carteira de imóveis." },
];

export const TYPE_LABEL: Record<AdvertiserType, string> = { OWNER: "Proprietário", BROKER: "Corretor", AGENCY: "Imobiliária" };

export const XML_IMPORT_STATUS_LABEL: Record<XmlImportStatus, string> = {
  ACTIVE: "Importando",
  NOT_PUBLISHED: "Parada",
  INACTIVE: "Desativada",
  NO_XML: "Sem XML",
};

/** Explicação de cada situação (filtro e dica do selo). */
export const XML_IMPORT_STATUS_DESCRIPTION: Record<XmlImportStatus, string> = {
  ACTIVE: "Publicado, com XML e integração ativa: entra na importação da madrugada.",
  NOT_PUBLISHED: "Tem XML e integração ativa, mas o anunciante não está publicado: não importa.",
  INACTIVE: "Tem XML, mas a integração está desativada: não importa.",
  NO_XML: "Sem URL de XML: os imóveis são cadastrados pelo painel.",
};
