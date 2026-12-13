import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import type { UserDetail } from "@/features/users/types";
import { UserForm } from "@/features/users/user-form";
import { ApiError, apiFetch } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import type { LookupOption } from "@/lib/api/types";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar usuário" };

export default async function EditUserPage({ params }: PageProps<"/usuarios/[id]">) {
  await requirePermission("user", "update");
  const { id } = await params;
  const [user, profiles] = await Promise.all([
    resource.get<UserDetail>("users", id).catch((e) => {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }),
    apiFetch<LookupOption[]>("/users/lookup-profile/").catch(() => []),
  ]);
  if (!user) notFound();
  return (
    <>
      <PageHeader title={user.name || user.email} description={user.email} crumbs={[{ label: "Usuários", href: "/usuarios" }, { label: "Editar" }]} />
      <UserForm user={user} profiles={profiles} />
    </>
  );
}
