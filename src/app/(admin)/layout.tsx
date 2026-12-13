import { AdminShell } from "@/components/layout/shell";
import { NAV } from "@/config/nav";
import { signOut } from "@/lib/auth/actions";
import { hasPermission, requireSession } from "@/lib/auth/session";
import { getCurrentUser } from "@/lib/auth/current-user";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  const user = await getCurrentUser();
  const groups = NAV.map((g) => ({ ...g, items: g.items.filter((it) => hasPermission(session, it.viewName)) })).filter((g) => g.items.length);

  return (
    <AdminShell
      groups={groups}
      user={{ name: user?.name ?? session.name, email: user?.email ?? "", role: user?.role ?? session.role, image: user?.profile_image ?? null }}
      onSignOut={signOut}
    >
      {children}
    </AdminShell>
  );
}
