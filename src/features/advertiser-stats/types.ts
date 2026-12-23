/** Estatísticas por anunciante, conforme `core/modules/advertiser_stats/docs/index.md` da API. */

export interface AdvertiserStatsRow {
  id: string;
  name: string;
  type: "OWNER" | "BROKER" | "AGENCY";
  type_label: string;
  portal: string;
  portal_name: string;
  logo_url: string | null;
  /** Vazio quando o anunciante não tem e-mail real (não recebe relatório). */
  email: string;
  notify_by_email: boolean;
  properties: number;
  views: number;
  phone_clicks: number;
  whatsapp_clicks: number;
  inquiries: number;
  property_requests: number;
  total_leads: number;
  /** Oportunidades / imóveis × 100; `null` sem imóveis. */
  performance: number | null;
  /** Marcado de início: teve contato no período, tem imóvel e e-mail. */
  suggested: boolean;
}

export interface AdvertiserStatsCounts {
  properties: number;
  views: number;
  phone_clicks: number;
  whatsapp_clicks: number;
  inquiries: number;
  total_leads: number;
}

export interface AdvertiserStatsSummary {
  start: string;
  end: string;
  period_label: string;
  rows: AdvertiserStatsRow[];
  /** Proprietários (pessoa física) somados numa linha, como no legado. */
  owners: AdvertiserStatsCounts & { count: number };
  totals: AdvertiserStatsCounts & { property_requests: number; performance: number | null };
}

export interface ReportPreview {
  to_email: string;
  to_name: string;
  subject: string;
  html: string;
  can_send: boolean;
}

export interface SendResult {
  queued: number;
  skipped: string[];
}

export type SortKey = "name" | "properties" | "views" | "phone_clicks" | "whatsapp_clicks" | "inquiries" | "property_requests" | "total_leads" | "performance";
