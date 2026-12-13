import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { MenuForm } from "@/features/menus/menu-form";
import type { MenuItemDetail } from "@/features/menus/types";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar item de menu" };

export default async function EditMenuPage({ params }: PageProps<"/menus/[id]">) {
  await requirePermission("portal_menu_item", "update");
  const { id } = await params;
  const item = await resource.get<MenuItemDetail>("portal-menu-items", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!item) notFound();
  return (
    <>
      <PageHeader title={item.label} description={`${item.portal_name} · ${item.path}`} crumbs={[{ label: "Menus do site", href: "/menus" }, { label: "Editar" }]} />
      <MenuForm item={item} />
    </>
  );
}
