import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { StateForm } from "@/features/states/state-form";
import type { StateDetail } from "@/features/states/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar estado" };

export default async function EditStatePage({ params }: PageProps<"/estados/[id]">) {
  await requirePermission("state", "update");
  const { id } = await params;
  const state = await resource.get<StateDetail>("states", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!state) notFound();
  return (
    <>
      <PageHeader title={`${state.name} (${state.code})`} crumbs={[{ label: "Estados", href: "/estados" }, { label: "Editar" }]} />
      <StateForm state={state} />
    </>
  );
}
