import { PageHeader } from "@/components/layout/page-header";
import { UserForm } from "@/features/users/user-form";
import { apiFetch } from "@/lib/api/client";
import type { LookupOption } from "@/lib/api/types";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Novo usuário" };

export default async function NewUserPage() {
  await requirePermission("user", "create");
  const profiles = await apiFetch<LookupOption[]>("/users/lookup-profile/").catch(() => []);
  return (
    <>
      <PageHeader title="Novo usuário" crumbs={[{ label: "Usuários", href: "/usuarios" }, { label: "Novo" }]} />
      <UserForm user={null} profiles={profiles} />
    </>
  );
}
