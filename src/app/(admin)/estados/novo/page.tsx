import { PageHeader } from "@/components/layout/page-header";
import { StateForm } from "@/features/states/state-form";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Novo estado" };

export default async function NewStatePage() {
  await requirePermission("state", "create");
  return (
    <>
      <PageHeader title="Novo estado" crumbs={[{ label: "Estados", href: "/estados" }, { label: "Novo" }]} />
      <StateForm state={null} />
    </>
  );
}
