import { PageHeader } from "@/components/layout/page-header";
import { PortalForm } from "@/features/portals/portal-form";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Novo portal" };

export default async function NewPortalPage() {
  await requirePermission("portal", "create");
  const [cities, portals] = await Promise.all([resource.lookup("cities").catch(() => []), resource.lookup("portals").catch(() => [])]);
  return (
    <>
      <PageHeader title="Novo portal" crumbs={[{ label: "Portais", href: "/portais" }, { label: "Novo" }]} />
      <PortalForm portal={null} cities={cities} portals={portals} />
    </>
  );
}
