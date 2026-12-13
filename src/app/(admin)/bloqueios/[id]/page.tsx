import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { BlockedSenderForm } from "@/features/blocked-senders/blocked-sender-form";
import type { BlockedSenderDetail } from "@/features/blocked-senders/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar bloqueio" };

export default async function EditBlockedSenderPage({ params }: PageProps<"/bloqueios/[id]">) {
  await requirePermission("blocked_sender", "update");
  const { id } = await params;
  const blockedSender = await resource.get<BlockedSenderDetail>("blocked-senders", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!blockedSender) notFound();
  return (
    <>
      <PageHeader
        title={blockedSender.email || blockedSender.ip_address || "Bloqueio"}
        description={blockedSender.reason || undefined}
        crumbs={[{ label: "Remetentes bloqueados", href: "/bloqueios" }, { label: "Editar" }]}
      />
      <BlockedSenderForm blockedSender={blockedSender} />
    </>
  );
}
