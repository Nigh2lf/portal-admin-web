import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { ListaDetalhe, SecaoDetalhe, TextoLongo } from "@/features/compartilhado/detalhe";
import { FORMULARIOS, MOTIVOS_BARRADO, type TentativaBarradaDetalhe } from "@/features/leads/types";
import { ApiError } from "@/lib/api/client";
import { recurso } from "@/lib/api/resources";
import { requirePermissao } from "@/lib/auth/session";
import { formatarData } from "@/lib/utils/format";

export const metadata = { title: "Tentativa barrada" };

export default async function TentativaBarradaPage({ params }: PageProps<"/tentativas-barradas/[id]">) {
  await requirePermissao("rejected_submission");
  const { id } = await params;
  const t = await recurso.obter<TentativaBarradaDetalhe>("rejected-submissions", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!t) notFound();

  return (
    <>
      <PageHeader
        titulo={MOTIVOS_BARRADO[t.reason] ?? t.reason}
        descricao={`${FORMULARIOS[t.form] ?? t.form} · ${formatarData(t.created_at, true)}${t.portal_name ? ` · ${t.portal_name}` : ""}`}
        crumbs={[{ label: "Tentativas barradas", href: "/tentativas-barradas" }, { label: "Detalhe" }]}
      />
      <div className="flex max-w-4xl flex-col gap-6">
        <SecaoDetalhe titulo="Por que foi barrada">
          <ListaDetalhe
            itens={[
              { rotulo: "Motivo", valor: MOTIVOS_BARRADO[t.reason] ?? t.reason },
              { rotulo: "Formulário", valor: FORMULARIOS[t.form] ?? t.form },
              { rotulo: "Score do reCAPTCHA", valor: t.recaptcha_score === null ? null : t.recaptcha_score.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) },
              { rotulo: "Ação do reCAPTCHA", valor: t.recaptcha_action },
              { rotulo: "Detalhe", valor: t.detail, largo: true },
            ]}
          />
        </SecaoDetalhe>

        <SecaoDetalhe titulo="O que foi enviado">
          <ListaDetalhe
            itens={[
              { rotulo: "Nome", valor: t.name },
              { rotulo: "E-mail", valor: t.email },
              { rotulo: "Telefone", valor: t.phone },
              { rotulo: "Imóvel (referência)", valor: t.property_reference_code ? <span className="font-mono">{t.property_reference_code}</span> : null },
            ]}
          />
          <div className="mt-4">
            <p className="mb-1 text-xs font-medium text-muted-foreground">Mensagem</p>
            <TextoLongo texto={t.message} vazio="Sem mensagem." />
          </div>
        </SecaoDetalhe>

        <SecaoDetalhe titulo="Dados técnicos">
          <ListaDetalhe
            itens={[
              { rotulo: "IP", valor: t.ip_address ? <span className="font-mono">{t.ip_address}</span> : null },
              { rotulo: "Dispositivo", valor: t.is_mobile ? "Celular" : "Computador" },
              { rotulo: "Página de origem", valor: t.referer ? <span className="break-all">{t.referer}</span> : null, largo: true },
            ]}
          />
        </SecaoDetalhe>
      </div>
    </>
  );
}
