export interface PortalListItem {
  id: string;
  name: string;
  slug: string;
  domain: string;
  is_active: boolean;
  main_city: string | null;
  main_city_name: string | null;
  email: string;
  logo_url: string | null;
  created_at: string;
}

export interface ItemMenuPortal {
  id?: string;
  label: string;
  path: string;
  sort_order: number;
  is_active: boolean;
}

export interface PortalDetail {
  id: string;
  slug: string;
  name: string;
  domain: string;
  extra_domains: string[];
  is_active: boolean;
  main_city: string | null;
  main_city_name: string | null;
  cities: string[];
  combined_portals: string[];
  show_city_filter: boolean;
  email: string;
  signup_notification_email: string;
  phone: string;
  whatsapp: string;
  address: string;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  about_text: string;
  facebook_url: string;
  instagram_url: string;
  ga4_measurement_id: string;
  recaptcha_site_key: string;
  logo_url: string | null;
  logo_mobile_url: string | null;
  og_image_url: string | null;
  watermark_url: string | null;
  primary_color: string;
  secondary_color: string;
  realtors_page_slug: string;
  results_per_page: number;
  thumbnail_max_width: number;
  thumbnail_max_height: number;
  watermark_position: number;
  menu_items: ItemMenuPortal[];
  legacy_id: number | null;
  created_at: string;
  updated_at: string;
}

/** Campos de imagem do portal (enviados em multipart, separados do JSON). */
export const PORTAL_IMAGES = ["logo", "logo_mobile", "og_image", "watermark"] as const;
export type PortalImage = (typeof PORTAL_IMAGES)[number];

export const IMAGE_LABEL: Record<PortalImage, { label: string; hint: string }> = {
  logo: { label: "Logotipo", hint: "Exibido no cabeçalho do site." },
  logo_mobile: { label: "Logotipo (mobile)", hint: "Versão compacta para telas pequenas." },
  og_image: { label: "Imagem de compartilhamento (OG)", hint: "Usada ao compartilhar o site em redes sociais." },
  watermark: { label: "Marca d'água", hint: "Aplicada sobre as fotos dos imóveis." },
};

/** Posições da marca d'água numa grade 3×3 (1 = superior esquerda … 9 = inferior direita). */
export const WATERMARK_POSITIONS: Array<{ value: number; label: string }> = [
  { value: 1, label: "Superior esquerda" },
  { value: 2, label: "Superior centro" },
  { value: 3, label: "Superior direita" },
  { value: 4, label: "Centro esquerda" },
  { value: 5, label: "Centro" },
  { value: 6, label: "Centro direita" },
  { value: 7, label: "Inferior esquerda" },
  { value: 8, label: "Inferior centro" },
  { value: 9, label: "Inferior direita" },
];
