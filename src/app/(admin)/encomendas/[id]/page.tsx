import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { DeleteButton } from "@/features/shared/delete-button";
import { DetailList, DetailSection, LongText } from "@/features/shared/detail";
import { RecordDispatches } from "@/features/dispatches/record-dispatches";
import { DeletedNotice, originItems } from "@/features/leads/lead-audit";
import { priceRange } from "@/features/leads/price";
import { purposeLabel, financingLabel, type PropertyRequestDetail } from "@/features/leads/types";
import { SendToPartners } from "@/features/property-requests/send-to-partners";
import type { RequestPartners } from "@/features/property-requests/types";
import { ApiError, apiFetch } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate, formatCurrency, formatPhone } from "@/lib/utils/format";

export const metadata = { title: "Encomenda" };

export default async function PropertyRequestPage({ params }: PageProps<"/encomendas/[id]">) {
  const session = await requirePermission("property_request");
  const { id } = await params;
  const e = await resource.get<PropertyRequestDetail>("property-requests", id).catch((err) => {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  });
  if (!e) notFound();
  const partners = e.deleted_at
    ? null
    : await apiFetch<RequestPartners>(`/property-requests/${e.id}/partners/`).catch(() => null);

  return (
    <>
      <PageHeader
        title={e.name}
        description={`Recebida em ${formatDate(e.created_at, true)} pelo portal ${e.portal_name}`}
        crumbs={[{ label: "Encomendas", href: "/encomendas" }, { label: "Detalhe" }]}
        actions={!e.deleted_at && hasPermission(session, "property_request", "delete") && <DeleteButton resource="property-requests" id={e.id} label={`a encomenda de ${e.name}`} backHref="/encomendas" />}
      />
      <div className="flex max-w-4xl flex-col gap-6">
        <DeletedNotice lead={e} />
        <DetailSection title="O que procura">
          <DetailList
            items={[
              { label: "Finalidade", value: <Badge variant="outline">{purposeLabel(e.purpose)}</Badge> },
              { label: "Tipo de imóvel", value: e.property_type_name || "Qualquer tipo" },
              { label: "Cidade", value: e.city_name },
              { label: "Bairro", value: e.neighborhood_name },
              { label: "Faixa de preço", value: priceRange(e.min_price, e.max_price) },
              { label: "Preço mínimo", value: formatCurrency(e.min_price) },
              { label: "Preço máximo", value: formatCurrency(e.max_price) },
              { label: "Forma de pagamento", value: financingLabel(e.funding) },
              { label: "Em condomínio", value: e.is_in_condominium === null ? "Indiferente" : e.is_in_condominium ? "Sim" : "Não" },
              { label: "Enviada a parceiros", value: e.is_partner_broadcast ? <Badge variant="secondary">Sim</Badge> : "Ainda não" },
            ]}
          />
          <div className="mt-4">
            <p className="mb-1 text-xs font-medium text-muted-foreground">Observações</p>
            <LongText text={e.message} empty="Sem observações." />
          </div>
        </DetailSection>

        <DetailSection title="Contato">
          <DetailList
            items={[
              { label: "Nome", value: e.name },
              { label: "E-mail", value: <a href={`mailto:${e.email}`} className="hover:underline">{e.email}</a> },
              { label: "Telefone", value: formatPhone(e.phone) },
              { label: "Portal", value: e.portal_name },
              { label: "Anunciante", value: e.advertiser_name },
            ]}
          />
        </DetailSection>

        {!e.deleted_at && (
          <DetailSection
            title="Enviar aos parceiros"
            description="Anunciantes marcados para receber encomendas, agrupados pela cidade do portal. Marque quem deve receber e envie; a resposta deles vai direto para o cliente."
          >
            {partners ? (
              <SendToPartners requestId={e.id} partners={partners} canSend={hasPermission(session, "property_request", "create")} />
            ) : (
              <p className="text-sm text-destructive">Não foi possível carregar os anunciantes parceiros.</p>
            )}
          </DetailSection>
        )}

        <DetailSection title="Dados técnicos">
          <DetailList
            items={[
              ...originItems(e),
              { label: "ID legado", value: e.legacy_id },
              { label: "Atualizada em", value: formatDate(e.updated_at, true) },
            ]}
          />
        </DetailSection>

        <RecordDispatches type="property_request" id={e.id} route={`/encomendas/${e.id}`} />
      </div>
    </>
  );
}
