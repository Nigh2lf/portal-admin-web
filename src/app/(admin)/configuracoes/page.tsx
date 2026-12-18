import { PageHeader } from "@/components/layout/page-header";
import { GeneralSettingsForm } from "@/features/general-settings/general-settings-form";
import type { GeneralSettings } from "@/features/general-settings/types";
import { apiFetch } from "@/lib/api/client";
import { hasPermission, requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Configurações gerais" };

export default async function GeneralSettingsPage() {
  const session = await requirePermission("general_settings");
  const settings = await apiFetch<GeneralSettings>("/general-settings/");
  const readOnly = !hasPermission(session, "general_settings", "update");

  return (
    <>
      <PageHeader
        title="Configurações gerais"
        description={readOnly ? "Seu perfil pode ver estas configurações, mas não alterá-las." : "Configurações do sistema que valem para todos os portais."}
        crumbs={[{ label: "Configurações gerais" }]}
      />
      <GeneralSettingsForm settings={settings} readOnly={readOnly} />
    </>
  );
}
