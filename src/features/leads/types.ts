/** Tipos dos leads somente leitura (`GET`/`DELETE`), conforme docs dos módulos da API. */

/** Origem do envio, resultado do reCAPTCHA e exclusão lógica: comuns ao detalhe dos quatro tipos de lead. */
export interface LeadAudit {
  ip_address: string | null;
  referer: string;
  is_mobile: boolean;
  recaptcha_status: string;
  recaptcha_score: number | null;
  deleted_at: string | null;
  deleted_by_email: string | null;
}

export interface InquiryListItem {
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

export interface InquiryDetail extends InquiryListItem, LeadAudit {
  message: string;
  contact_preferences: string[];
  property_title: string | null;
  legacy_id: number | null;
  updated_at: string;
}

export interface ContactMessageListItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  portal: string;
  portal_name: string;
  created_at: string;
}

export interface ContactMessageDetail extends ContactMessageListItem, LeadAudit {
  message: string;
  legacy_id: number | null;
  updated_at: string;
}

export type Purpose = "SALE" | "RENT" | "SEASONAL";
export type Financing = "FINANCING" | "CASH" | "FGTS" | "EXCHANGE" | "";

export interface PropertyRequestListItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  purpose: Purpose;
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

export interface PropertyRequestDetail extends PropertyRequestListItem, LeadAudit {
  funding: Financing;
  message: string;
  is_in_condominium: boolean | null;
  legacy_id: number | null;
  updated_at: string;
}

export interface AdvertiserLeadListItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  portal: string;
  portal_name: string;
  created_at: string;
}

export interface AdvertiserLeadDetail extends AdvertiserLeadListItem, LeadAudit {
  message: string;
  legacy_id: number | null;
  updated_at: string;
}

export const PURPOSES: Record<Purpose, string> = { SALE: "Venda", RENT: "Locação", SEASONAL: "Temporada" };

export const FINANCINGS: Record<Exclude<Financing, "">, string> = {
  FINANCING: "Financiamento",
  CASH: "À vista",
  FGTS: "FGTS",
  EXCHANGE: "Permuta",
};

export type PublicForm = "inquiry" | "contact" | "property_request" | "advertiser_lead";
export type RejectionReason = "BLOCKED_SENDER" | "RECAPTCHA_MISSING" | "RECAPTCHA_FAILED";

export interface RejectedSubmissionListItem {
  id: string;
  form: PublicForm;
  reason: RejectionReason;
  name: string;
  email: string;
  phone: string;
  portal: string | null;
  portal_name: string | null;
  ip_address: string | null;
  recaptcha_score: number | null;
  created_at: string;
}

export interface RejectedSubmissionDetail extends RejectedSubmissionListItem {
  message: string;
  property_reference_code: string;
  referer: string;
  is_mobile: boolean;
  recaptcha_action: string;
  detail: string;
}

export interface ContactClick {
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

export const FORMS: Record<PublicForm, string> = {
  inquiry: "Fale com o anunciante",
  contact: "Fale conosco",
  property_request: "Encomenda",
  advertiser_lead: "Quero anunciar",
};

export const REJECTION_REASONS: Record<RejectionReason, string> = {
  BLOCKED_SENDER: "Remetente bloqueado",
  RECAPTCHA_MISSING: "Sem token do reCAPTCHA",
  RECAPTCHA_FAILED: "reCAPTCHA reprovado",
};

export const CONTACT_CHANNELS: Record<string, string> = { PHONE: "Telefone", WHATSAPP: "WhatsApp", EMAIL: "E-mail" };

export function purposeLabel(p: string) {
  return PURPOSES[p as Purpose] ?? p;
}

export function financingLabel(f: string) {
  return f ? (FINANCINGS[f as Exclude<Financing, "">] ?? f) : "—";
}

export function channelLabel(c: string) {
  return CONTACT_CHANNELS[c] ?? c;
}
