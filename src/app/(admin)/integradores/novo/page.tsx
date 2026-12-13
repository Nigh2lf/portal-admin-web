import { PageHeader } from "@/components/layout/page-header";
import { IntegratorForm } from "@/features/integrators/integrator-form";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Novo integrador" };

export default async function NewIntegratorPage() {
  await requirePermission("integrator", "create");
  return (
    <>
      <PageHeader title="Novo integrador" crumbs={[{ label: "Integradores", href: "/integradores" }, { label: "Novo" }]} />
      <IntegratorForm integrator={null} />
    </>
  );
}
