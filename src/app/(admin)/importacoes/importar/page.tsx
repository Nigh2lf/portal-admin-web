import { PageHeader } from "@/components/layout/page-header";
import { BatchProgress } from "@/features/imports/batch-progress";
import { ImportForm } from "@/features/imports/import-form";
import type {
  AdvertiserXml,
  ImportBatchDetail,
} from "@/features/imports/types";
import { apiFetch } from "@/lib/api/client";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Importar agora" };

export default async function ImportNowPage() {
  await requirePermission("xml_import_run", "create");
  const [advertisers, activeBatch] = await Promise.all([
    apiFetch<AdvertiserXml[]>("/xml-import-runs/advertisers/"),
    apiFetch<ImportBatchDetail | null>(
      "/xml-import-runs/batches/active/",
    ).catch(() => null),
  ]);

  return (
    <>
      <PageHeader
        title="Importar agora"
        description="Escolha todos os anunciantes ou alguns deles. O progresso aparece aqui e na lista de importações."
        crumbs={[
          { label: "Importações XML", href: "/importacoes" },
          { label: "Importar agora" },
        ]}
      />
      <div className="mb-6">
        <BatchProgress initial={activeBatch} canCancel />
      </div>
      <ImportForm advertisers={advertisers} disabled={!!activeBatch} />
    </>
  );
}
