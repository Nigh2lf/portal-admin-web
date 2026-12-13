import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { ItemDetalhe } from "@/features/compartilhado/detalhe";
import { formatarData } from "@/lib/utils/format";
import type { AuditoriaLead } from "./types";

const RECAPTCHA: Record<string, string> = {
  APPROVED: "Aprovado",
  UNVERIFIED: "Não verificado (Google não respondeu)",
  DISABLED: "Validação desligada",
};

export function rotuloRecaptcha(status: string, score: number | null) {
  if (!status) return "Sem registro";
  const rotulo = RECAPTCHA[status] ?? status;
  return score === null ? rotulo : `${rotulo} (score ${score.toLocaleString("pt-BR", { maximumFractionDigits: 2 })})`;
}

/** Itens de origem do envio (IP, página, dispositivo, reCAPTCHA) para a seção "Dados técnicos". */
export function itensDeOrigem(l: AuditoriaLead): ItemDetalhe[] {
  return [
    { rotulo: "IP", valor: l.ip_address ? <span className="font-mono">{l.ip_address}</span> : null },
    { rotulo: "Dispositivo", valor: l.is_mobile ? "Celular" : "Computador" },
    { rotulo: "reCAPTCHA", valor: rotuloRecaptcha(l.recaptcha_status, l.recaptcha_score) },
    { rotulo: "Página de origem", valor: l.referer ? <span className="break-all">{l.referer}</span> : null, largo: true },
  ];
}

/** Aviso no topo do detalhe de um lead excluído (exclusão lógica). */
export function AvisoExcluido({ lead }: { lead: AuditoriaLead }) {
  if (!lead.deleted_at) return null;
  return (
    <Alert variant="destructive">
      <AlertTitle>Registro excluído</AlertTitle>
      <AlertDescription>
        Excluído em {formatarData(lead.deleted_at, true)}
        {lead.deleted_by_email ? ` por ${lead.deleted_by_email}` : ""}. Não aparece mais nas listagens nem no painel do anunciante; fica
        guardado para auditoria.
      </AlertDescription>
    </Alert>
  );
}
