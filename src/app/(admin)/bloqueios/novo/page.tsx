import { PageHeader } from "@/components/layout/page-header";
import { BlockedSenderForm } from "@/features/blocked-senders/blocked-sender-form";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Novo bloqueio" };

export default async function NewBlockedSenderPage() {
  await requirePermission("blocked_sender", "create");
  return (
    <>
      <PageHeader title="Novo bloqueio" crumbs={[{ label: "Remetentes bloqueados", href: "/bloqueios" }, { label: "Novo" }]} />
      <BlockedSenderForm blockedSender={null} />
    </>
  );
}
