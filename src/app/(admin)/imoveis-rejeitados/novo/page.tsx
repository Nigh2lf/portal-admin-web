import { PageHeader } from "@/components/layout/page-header";
import { RejectedPropertyForm } from "@/features/rejected-properties/rejected-property-form";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Nova rejeição" };

export default async function NewRejectedPropertyPage() {
  await requirePermission("rejected_property", "create");
  return (
    <>
      <PageHeader title="Nova rejeição" crumbs={[{ label: "Imóveis rejeitados", href: "/imoveis-rejeitados" }, { label: "Novo" }]} />
      <RejectedPropertyForm record={null} />
    </>
  );
}
