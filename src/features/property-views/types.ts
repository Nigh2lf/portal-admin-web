/** Um dia do relatório de visualizações (`date` em `YYYY-MM-DD`, horário de Brasília). */
export interface DailyViews {
  date: string;
  views: number;
  mobile_views: number;
}

export interface TopViewedProperty {
  /** `null` quando o imóvel foi apagado depois da visualização. */
  property: string | null;
  reference_code: string;
  title: string;
  advertiser_name: string;
  views: number;
}

export interface TopViewedAdvertiser {
  advertiser: string;
  name: string;
  views: number;
}

/** `GET /property-view-stats/`. */
export interface PropertyViewReport {
  start: string;
  end: string;
  total: number;
  mobile_views: number;
  properties_viewed: number;
  daily_average: number;
  days: DailyViews[];
  top_properties: TopViewedProperty[];
  top_advertisers: TopViewedAdvertiser[];
}

/** Parâmetros da URL da tela que a API aceita. */
export const VIEW_REPORT_FILTERS = ["start", "end", "advertiser", "portal"] as const;

const DAY_FORMATS = {
  short: { day: "2-digit", month: "2-digit" },
  long: { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

/** Formata `YYYY-MM-DD` sem passar pelo fuso do servidor ou do navegador. */
export function formatDay(date: string, style: keyof typeof DAY_FORMATS = "short") {
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { ...DAY_FORMATS[style], timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** Um acesso de `GET /property-view-stats/views/?date=`. */
export interface PropertyViewItem {
  id: string;
  /** Horário de Brasília, sem fuso (`YYYY-MM-DDTHH:MM:SS`). */
  created_at: string;
  property: string | null;
  property_reference_code: string;
  property_title: string | null;
  advertiser: string;
  advertiser_name: string;
  portal: string;
  portal_name: string;
  ip_address: string | null;
  is_mobile: boolean;
  referer: string;
}

/** `HH:MM:SS` de um `created_at` que a API já manda no horário de Brasília. */
export function formatTime(localIso: string) {
  return localIso.slice(11, 19);
}
