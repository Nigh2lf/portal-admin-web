import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { TipForm } from "@/features/tips/tip-form";
import type { TipDetail } from "@/features/tips/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar dica" };

export default async function EditTipPage({ params }: PageProps<"/dicas/[id]">) {
  await requirePermission("tip", "update");
  const { id } = await params;
  const tip = await resource.get<TipDetail>("tips", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!tip) notFound();
  return (
    <>
      <PageHeader title={tip.title} description={tip.portal_name ?? "Todos os portais"} crumbs={[{ label: "Dicas", href: "/dicas" }, { label: "Editar" }]} />
      <TipForm tip={tip} />
    </>
  );
}
