/** Disparos do sistema (e-mail e CRM), conforme `core/modules/dispatch/docs/index.md` da API. */

export type DispatchChannel = "EMAIL" | "CRM";
export type DispatchStatus = "PENDING" | "SENT" | "FAILED";

export interface DispatchListItem {
  id: string;
  channel: DispatchChannel;
  kind: string;
  status: DispatchStatus;
  recipient: string;
  recipient_name: string;
  subject: string;
  portal: string | null;
  portal_name: string | null;
  advertiser: string | null;
  advertiser_name: string | null;
  source_type: string;
  source_id: string | null;
  attempts: number;
  sent_at: string | null;
  delivery_event: string;
  delivery_event_at: string | null;
  can_resend: boolean;
  created_at: string;
}

export interface DispatchDetail extends DispatchListItem {
  cc: string[];
  reply_to: string;
  request_payload: string;
  response: string;
  provider_message_id: string;
  delivery_detail: string;
  updated_by_email: string | null;
  updated_at: string;
}

export const DISPATCH_CHANNELS: Record<DispatchChannel, string> = { EMAIL: "E-mail", CRM: "CRM" };

export const DISPATCH_STATUS: Record<DispatchStatus, string> = { PENDING: "Pendente", SENT: "Enviado", FAILED: "Falhou" };

export const DISPATCH_KINDS: Record<string, string> = {
  inquiry: "Mensagem de imóvel ao anunciante",
  vista_lead: "Lead ao CRM Vista",
  contact: "Contato do site ao portal",
  property_request: "Encomenda ao portal",
  property_request_partner: "Encomenda a anunciante parceiro",
  advertiser_lead: "Quero anunciar ao portal",
  welcome: "Boas-vindas ao anunciante",
  new_advertiser: "Aviso de novo cadastro ao portal",
  password_changed: "Aviso de troca de senha",
  forgot_password: "Redefinição de senha",
  verify_email: "Código de verificação",
  monthly_report: "Relatório mensal",
  import_report: "Relatório da importação XML",
  import_batch: "Resumo do lote de importação",
};

export const DELIVERY_EVENTS: Record<string, string> = {
  request: "Aceito pelo provedor",
  deferred: "Entrega adiada",
  soft_bounce: "Rejeição temporária",
  delivered: "Entregue",
  opened: "Aberto",
  unique_opened: "Aberto",
  proxy_open: "Aberto",
  click: "Link clicado",
  hard_bounce: "E-mail inexistente",
  invalid_email: "E-mail inválido",
  blocked: "Bloqueado",
  error: "Erro na entrega",
  spam: "Marcado como spam",
  unsubscribed: "Descadastrado",
};

export const FAILURE_EVENTS = new Set(["soft_bounce", "hard_bounce", "invalid_email", "blocked", "error", "spam", "unsubscribed"]);

/** Tela do admin de cada tipo de registro de origem. */
const ORIGINS: Record<string, { label: string; route?: string }> = {
  property_inquiry: { label: "Mensagem de imóvel", route: "/mensagens" },
  contact_message: { label: "Contato do site", route: "/contatos" },
  property_request: { label: "Encomenda", route: "/encomendas" },
  advertiser_lead: { label: "Lead de anunciante", route: "/leads-anunciantes" },
  advertiser: { label: "Anunciante", route: "/anunciantes" },
  user: { label: "Usuário", route: "/usuarios" },
  xml_import_run: { label: "Importação XML", route: "/importacoes" },
  xml_import_batch: { label: "Lote de importação", route: "/importacoes/lotes" },
};

export function dispatchKindLabel(kind: string) {
  return DISPATCH_KINDS[kind] ?? kind;
}

export function eventLabel(event: string) {
  return DELIVERY_EVENTS[event] ?? event;
}

export function dispatchOrigin(d: Pick<DispatchListItem, "source_type" | "source_id">): { label: string; href: string | null } | null {
  if (!d.source_type) return null;
  const origin = ORIGINS[d.source_type];
  if (!origin) return { label: d.source_type, href: null };
  return { label: origin.label, href: origin.route && d.source_id ? `${origin.route}/${d.source_id}` : null };
}
