import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { DetailList, DetailSection, LongText } from "@/features/shared/detail";
import { FORMS, REJECTION_REASONS, type RejectedSubmissionDetail } from "@/features/leads/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";
import { formatDate, formatPhone } from "@/lib/utils/format";

export const metadata = { title: "Tentativa barrada" };

export default async function RejectedSubmissionPage({ params }: PageProps<"/tentativas-barradas/[id]">) {
  await requirePermission("rejected_submission");
  const { id } = await params;
  const t = await resource.get<RejectedSubmissionDetail>("rejected-submissions", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!t) notFound();

  return (
    <>
      <PageHeader
        title={REJECTION_REASONS[t.reason] ?? t.reason}
        description={`${FORMS[t.form] ?? t.form} · ${formatDate(t.created_at, true)}${t.portal_name ? ` · ${t.portal_name}` : ""}`}
        crumbs={[{ label: "Tentativas barradas", href: "/tentativas-barradas" }, { label: "Detalhe" }]}
      />
      <div className="flex max-w-4xl flex-col gap-6">
        <DetailSection title="Por que foi barrada">
          <DetailList
            items={[
              { label: "Motivo", value: REJECTION_REASONS[t.reason] ?? t.reason },
              { label: "Formulário", value: FORMS[t.form] ?? t.form },
              { label: "Score do reCAPTCHA", value: t.recaptcha_score === null ? null : t.recaptcha_score.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) },
              { label: "Ação do reCAPTCHA", value: t.recaptcha_action },
              { label: "Detalhe", value: t.detail, wide: true },
            ]}
          />
        </DetailSection>

        <DetailSection title="O que foi enviado">
          <DetailList
            items={[
              { label: "Nome", value: t.name },
              { label: "E-mail", value: t.email },
              { label: "Telefone", value: formatPhone(t.phone) },
              { label: "Imóvel (referência)", value: t.property_reference_code ? <span className="font-mono">{t.property_reference_code}</span> : null },
            ]}
          />
          <div className="mt-4">
            <p className="mb-1 text-xs font-medium text-muted-foreground">Mensagem</p>
            <LongText text={t.message} empty="Sem mensagem." />
          </div>
        </DetailSection>

        <DetailSection title="Dados técnicos">
          <DetailList
            items={[
              { label: "IP", value: t.ip_address ? <span className="font-mono">{t.ip_address}</span> : null },
              { label: "Dispositivo", value: t.is_mobile ? "Celular" : "Computador" },
              { label: "Página de origem", value: t.referer ? <span className="break-all">{t.referer}</span> : null, wide: true },
            ]}
          />
        </DetailSection>
      </div>
    </>
  );
}
