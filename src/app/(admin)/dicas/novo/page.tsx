import { PageHeader } from "@/components/layout/page-header";
import { TipForm } from "@/features/tips/tip-form";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Nova dica" };

export default async function NewTipPage() {
  await requirePermission("tip", "create");
  return (
    <>
      <PageHeader title="Nova dica" crumbs={[{ label: "Dicas", href: "/dicas" }, { label: "Nova" }]} />
      <TipForm tip={null} />
    </>
  );
}
