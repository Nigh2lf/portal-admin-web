import { PageHeader } from "@/components/layout/page-header";
import { AdSpaceForm } from "@/features/ad-spaces/ad-space-form";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Novo espaço publicitário" };

export default async function NewAdSpacePage() {
  await requirePermission("ad_placement", "create");
  return (
    <>
      <PageHeader title="Novo espaço publicitário" crumbs={[{ label: "Espaços publicitários", href: "/espacos-publicitarios" }, { label: "Novo" }]} />
      <AdSpaceForm adSpace={null} />
    </>
  );
}
