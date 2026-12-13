import { PageHeader } from "@/components/layout/page-header";
import { ProfileForm } from "@/features/profiles/profile-form";
import type { MenuWithPermissions } from "@/features/profiles/types";
import { apiFetch } from "@/lib/api/client";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Novo perfil" };

export default async function NewProfilePage() {
  await requirePermission("profile", "create");
  const menus = await apiFetch<MenuWithPermissions[]>("/profiles/menus-permissions/");
  return (
    <>
      <PageHeader title="Novo perfil" crumbs={[{ label: "Perfis de acesso", href: "/perfis" }, { label: "Novo" }]} />
      <ProfileForm profile={null} menus={menus} />
    </>
  );
}
