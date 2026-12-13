import { PageHeader } from "@/components/layout/page-header";
import { MenuForm } from "@/features/menus/menu-form";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Novo item de menu" };

export default async function NewMenuPage({ searchParams }: PageProps<"/menus/novo">) {
  await requirePermission("portal_menu_item", "create");
  const sp = await searchParams;
  return (
    <>
      <PageHeader title="Novo item de menu" crumbs={[{ label: "Menus do site", href: "/menus" }, { label: "Novo" }]} />
      <MenuForm item={null} initialPortal={typeof sp.portal === "string" ? sp.portal : undefined} />
    </>
  );
}
