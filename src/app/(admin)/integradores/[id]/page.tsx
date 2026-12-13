import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { IntegratorForm } from "@/features/integrators/integrator-form";
import type { IntegratorDetail } from "@/features/integrators/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar integrador" };

export default async function EditIntegratorPage({ params }: PageProps<"/integradores/[id]">) {
  await requirePermission("integrator", "update");
  const { id } = await params;
  const integrator = await resource.get<IntegratorDetail>("integrators", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!integrator) notFound();
  return (
    <>
      <PageHeader title={integrator.name} description={integrator.slug} crumbs={[{ label: "Integradores", href: "/integradores" }, { label: "Editar" }]} />
      <IntegratorForm integrator={integrator} />
    </>
  );
}
