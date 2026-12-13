import { PageHeader } from "@/components/layout/page-header";
import { FeatureForm } from "@/features/features/feature-form";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Nova característica" };

export default async function NewFeaturePage() {
  await requirePermission("feature", "create");
  return (
    <>
      <PageHeader title="Nova característica" crumbs={[{ label: "Características", href: "/caracteristicas" }, { label: "Nova" }]} />
      <FeatureForm feature={null} />
    </>
  );
}
