import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { PlanForm } from "@/features/plans/plan-form";
import type { PlanDetail } from "@/features/plans/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar plano" };

export default async function EditPlanPage({ params }: PageProps<"/planos/[id]">) {
  await requirePermission("plan", "update");
  const { id } = await params;
  const plan = await resource.get<PlanDetail>("plans", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!plan) notFound();
  return (
    <>
      <PageHeader title={plan.name} description={plan.slug} crumbs={[{ label: "Planos", href: "/planos" }, { label: "Editar" }]} />
      <PlanForm plan={plan} />
    </>
  );
}
