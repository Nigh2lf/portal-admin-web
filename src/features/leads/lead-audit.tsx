import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { ItemDetail } from "@/features/shared/detail";
import { formatDate } from "@/lib/utils/format";
import type { LeadAudit } from "./types";

const RECAPTCHA: Record<string, string> = {
  APPROVED: "Aprovado",
  UNVERIFIED: "Não verificado (Google não respondeu)",
  DISABLED: "Validação desligada",
};

export function recaptchaLabel(status: string, score: number | null) {
  if (!status) return "Sem registro";
  const label = RECAPTCHA[status] ?? status;
  return score === null ? label : `${label} (score ${score.toLocaleString("pt-BR", { maximumFractionDigits: 2 })})`;
}

/** Itens de origem do envio (IP, página, dispositivo, reCAPTCHA) para a seção "Dados técnicos". */
export function originItems(l: LeadAudit): ItemDetail[] {
  return [
    { label: "IP", value: l.ip_address ? <span className="font-mono">{l.ip_address}</span> : null },
    { label: "Dispositivo", value: l.is_mobile ? "Celular" : "Computador" },
    { label: "reCAPTCHA", value: recaptchaLabel(l.recaptcha_status, l.recaptcha_score) },
    { label: "Página de origem", value: l.referer ? <span className="break-all">{l.referer}</span> : null, wide: true },
  ];
}

/** Aviso no topo do detalhe de um lead excluído (exclusão lógica). */
export function DeletedNotice({ lead }: { lead: LeadAudit }) {
  if (!lead.deleted_at) return null;
  return (
    <Alert variant="destructive">
      <AlertTitle>Registro excluído</AlertTitle>
      <AlertDescription>
        Excluído em {formatDate(lead.deleted_at, true)}
        {lead.deleted_by_email ? ` por ${lead.deleted_by_email}` : ""}. Não aparece mais nas listagens nem no painel do anunciante; fica
        guardado para auditoria.
      </AlertDescription>
    </Alert>
  );
}
