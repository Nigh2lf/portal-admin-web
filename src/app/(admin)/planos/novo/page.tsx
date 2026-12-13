import { PageHeader } from "@/components/layout/page-header";
import { PlanForm } from "@/features/plans/plan-form";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Novo plano" };

export default async function NewPlanPage() {
  await requirePermission("plan", "create");
  return (
    <>
      <PageHeader title="Novo plano" crumbs={[{ label: "Planos", href: "/planos" }, { label: "Novo" }]} />
      <PlanForm plan={null} />
    </>
  );
}
