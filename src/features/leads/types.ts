/** Tipos dos leads somente leitura (`GET`/`DELETE`), conforme docs dos módulos da API. */

/** Origem do envio, resultado do reCAPTCHA e exclusão lógica: comuns ao detalhe dos quatro tipos de lead. */
export interface AuditoriaLead {
  ip_address: string | null;
  referer: string;
  is_mobile: boolean;
  recaptcha_status: string;
  recaptcha_score: number | null;
  deleted_at: string | null;
  deleted_by_email: string | null;
}

export interface MensagemLista {
  id: string;
  name: string;
  email: string;
  phone: string;
  advertiser: string;
  advertiser_name: string;
  portal: string;
  portal_name: string;
  property: string | null;
  property_reference_code: string;
  forwarded_to_crm_at: string | null;
  created_at: string;
}

export interface MensagemDetalhe extends MensagemLista, AuditoriaLead {
  message: string;
  contact_preferences: string[];
  property_title: string | null;
  legacy_id: number | null;
  updated_at: string;
}

export interface ContatoLista {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  portal: string;
  portal_name: string;
  created_at: string;
}

export interface ContatoDetalhe extends ContatoLista, AuditoriaLead {
  message: string;
  legacy_id: number | null;
  updated_at: string;
}

export type Finalidade = "SALE" | "RENT" | "SEASONAL";
export type Financiamento = "FINANCING" | "CASH" | "FGTS" | "EXCHANGE" | "";

export interface EncomendaLista {
  id: string;
  name: string;
  email: string;
  phone: string;
  purpose: Finalidade;
  portal: string;
  portal_name: string;
  advertiser: string | null;
  advertiser_name: string | null;
  property_type: string | null;
  property_type_name: string | null;
  city: string | null;
  city_name: string | null;
  neighborhood: string | null;
  neighborhood_name: string | null;
  min_price: string | null;
  max_price: string | null;
  is_partner_broadcast: boolean;
  created_at: string;
}

export interface EncomendaDetalhe extends EncomendaLista, AuditoriaLead {
  funding: Financiamento;
  message: string;
  is_in_condominium: boolean | null;
  legacy_id: number | null;
  updated_at: string;
}

export interface LeadAnuncianteLista {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  portal: string;
  portal_name: string;
  created_at: string;
}

export interface LeadAnuncianteDetalhe extends LeadAnuncianteLista, AuditoriaLead {
  message: string;
  legacy_id: number | null;
  updated_at: string;
}

export const FINALIDADES: Record<Finalidade, string> = { SALE: "Venda", RENT: "Locação", SEASONAL: "Temporada" };

export const FINANCIAMENTOS: Record<Exclude<Financiamento, "">, string> = {
  FINANCING: "Financiamento",
  CASH: "À vista",
  FGTS: "FGTS",
  EXCHANGE: "Permuta",
};

export type FormularioPublico = "inquiry" | "contact" | "property_request" | "advertiser_lead";
export type MotivoBarrado = "BLOCKED_SENDER" | "RECAPTCHA_MISSING" | "RECAPTCHA_FAILED";

export interface TentativaBarradaLista {
  id: string;
  form: FormularioPublico;
  reason: MotivoBarrado;
  name: string;
  email: string;
  phone: string;
  portal: string | null;
  portal_name: string | null;
  ip_address: string | null;
  recaptcha_score: number | null;
  created_at: string;
}

export interface TentativaBarradaDetalhe extends TentativaBarradaLista {
  message: string;
  property_reference_code: string;
  referer: string;
  is_mobile: boolean;
  recaptcha_action: string;
  detail: string;
}

export interface CliqueContato {
  id: string;
  channel: "PHONE" | "WHATSAPP";
  property: string | null;
  property_reference_code: string;
  advertiser: string;
  advertiser_name: string;
  portal: string;
  portal_name: string;
  ip_address: string | null;
  is_mobile: boolean;
  created_at: string;
}

export const FORMULARIOS: Record<FormularioPublico, string> = {
  inquiry: "Fale com o anunciante",
  contact: "Fale conosco",
  property_request: "Encomenda",
  advertiser_lead: "Quero anunciar",
};

export const MOTIVOS_BARRADO: Record<MotivoBarrado, string> = {
  BLOCKED_SENDER: "Remetente bloqueado",
  RECAPTCHA_MISSING: "Sem token do reCAPTCHA",
  RECAPTCHA_FAILED: "reCAPTCHA reprovado",
};

export const CANAIS_CONTATO: Record<string, string> = { PHONE: "Telefone", WHATSAPP: "WhatsApp", EMAIL: "E-mail" };

export function rotuloFinalidade(p: string) {
  return FINALIDADES[p as Finalidade] ?? p;
}

export function rotuloFinanciamento(f: string) {
  return f ? (FINANCIAMENTOS[f as Exclude<Financiamento, "">] ?? f) : "—";
}

export function rotuloCanal(c: string) {
  return CANAIS_CONTATO[c] ?? c;
}
