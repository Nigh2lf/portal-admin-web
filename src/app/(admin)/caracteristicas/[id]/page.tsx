import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { FeatureForm } from "@/features/features/feature-form";
import { SCOPE_LABEL, type FeatureDetail } from "@/features/features/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar característica" };

export default async function EditFeaturePage({ params }: PageProps<"/caracteristicas/[id]">) {
  await requirePermission("feature", "update");
  const { id } = await params;
  const feature = await resource.get<FeatureDetail>("features", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!feature) notFound();
  return (
    <>
      <PageHeader title={feature.name} description={SCOPE_LABEL[feature.scope]} crumbs={[{ label: "Características", href: "/caracteristicas" }, { label: "Editar" }]} />
      <FeatureForm feature={feature} />
    </>
  );
}
