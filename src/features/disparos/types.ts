/** Disparos do sistema (e-mail e CRM), conforme `core/modules/dispatch/docs/index.md` da API. */

export type CanalDisparo = "EMAIL" | "CRM";
export type StatusDisparo = "PENDING" | "SENT" | "FAILED";

export interface DisparoLista {
  id: string;
  channel: CanalDisparo;
  kind: string;
  status: StatusDisparo;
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

export interface DisparoDetalhe extends DisparoLista {
  cc: string[];
  reply_to: string;
  request_payload: string;
  response: string;
  provider_message_id: string;
  delivery_detail: string;
  updated_by_email: string | null;
  updated_at: string;
}

export const CANAIS_DISPARO: Record<CanalDisparo, string> = { EMAIL: "E-mail", CRM: "CRM" };

export const STATUS_DISPARO: Record<StatusDisparo, string> = { PENDING: "Pendente", SENT: "Enviado", FAILED: "Falhou" };

export const TIPOS_DISPARO: Record<string, string> = {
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

export const EVENTOS_ENTREGA: Record<string, string> = {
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

export const EVENTOS_COM_FALHA = new Set(["soft_bounce", "hard_bounce", "invalid_email", "blocked", "error", "spam", "unsubscribed"]);

/** Tela do admin de cada tipo de registro de origem. */
const ORIGENS: Record<string, { rotulo: string; rota?: string }> = {
  property_inquiry: { rotulo: "Mensagem de imóvel", rota: "/mensagens" },
  contact_message: { rotulo: "Contato do site", rota: "/contatos" },
  property_request: { rotulo: "Encomenda", rota: "/encomendas" },
  advertiser_lead: { rotulo: "Lead de anunciante", rota: "/leads-anunciantes" },
  advertiser: { rotulo: "Anunciante", rota: "/anunciantes" },
  user: { rotulo: "Usuário", rota: "/usuarios" },
  xml_import_run: { rotulo: "Importação XML", rota: "/importacoes" },
  xml_import_batch: { rotulo: "Lote de importação", rota: "/importacoes/lotes" },
};

export function rotuloTipoDisparo(kind: string) {
  return TIPOS_DISPARO[kind] ?? kind;
}

export function rotuloEvento(evento: string) {
  return EVENTOS_ENTREGA[evento] ?? evento;
}

export function origemDoDisparo(d: Pick<DisparoLista, "source_type" | "source_id">): { rotulo: string; href: string | null } | null {
  if (!d.source_type) return null;
  const origem = ORIGENS[d.source_type];
  if (!origem) return { rotulo: d.source_type, href: null };
  return { rotulo: origem.rotulo, href: origem.rota && d.source_id ? `${origem.rota}/${d.source_id}` : null };
}
