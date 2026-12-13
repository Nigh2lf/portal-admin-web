import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { PasswordForm } from "@/features/users/password-form";
import { requireSession } from "@/lib/auth/session";
import { getCurrentUser } from "@/lib/auth/current-user";

export const metadata = { title: "Minha conta" };

export default async function MyAccountPage() {
  const session = await requireSession();
  const user = await getCurrentUser();
  return (
    <>
      <PageHeader title="Minha conta" crumbs={[{ label: "Minha conta" }]} />
      <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-5">
          <h2 className="mb-4 font-semibold">Dados</h2>
          <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-sm">
            <dt className="text-muted-foreground">Nome</dt><dd>{user?.name ?? session.name}</dd>
            <dt className="text-muted-foreground">E-mail</dt><dd>{user?.email ?? "—"}</dd>
            <dt className="text-muted-foreground">Papel</dt><dd><Badge variant={user?.role === "ADMIN" ? "default" : "secondary"}>{user?.role ?? session.role}</Badge></dd>
            <dt className="text-muted-foreground">Telas liberadas</dt><dd>{Object.values(session.permissions).filter((p) => p.read).length}</dd>
          </dl>
        </section>
        <section className="rounded-xl border bg-card p-5">
          <h2 className="mb-4 font-semibold">Alterar senha</h2>
          <PasswordForm />
        </section>
      </div>
    </>
  );
}
