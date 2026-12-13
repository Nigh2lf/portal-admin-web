import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { ProfileForm } from "@/features/profiles/profile-form";
import type { MenuWithPermissions, ProfileDetail } from "@/features/profiles/types";
import { ApiError, apiFetch } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar perfil" };

export default async function EditProfilePage({ params }: PageProps<"/perfis/[id]">) {
  await requirePermission("profile", "update");
  const { id } = await params;
  const [profile, menus] = await Promise.all([
    resource.get<ProfileDetail>("profiles", id).catch((e) => {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }),
    apiFetch<MenuWithPermissions[]>("/profiles/menus-permissions/"),
  ]);
  if (!profile) notFound();
  return (
    <>
      <PageHeader title={profile.name} crumbs={[{ label: "Perfis de acesso", href: "/perfis" }, { label: "Editar" }]} />
      <ProfileForm profile={profile} menus={menus} />
    </>
  );
}
