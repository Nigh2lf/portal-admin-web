"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SwitchField } from "@/features/common/switch-field";
import { rowsToList, listToRows } from "@/features/common/helpers";
import { handleResult } from "@/features/common/submit";
import { saveResource } from "@/lib/actions/crud";
import { propertyTypeSchema, type PropertyTypeForm as Values } from "./schemas";
import type { PropertyTypeDetail } from "./types";

export function PropertyTypeForm({ type }: { type: PropertyTypeDetail | null }) {
  const router = useRouter();
  const { register, handleSubmit, control, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(propertyTypeSchema),
    defaultValues: {
      name: type?.name ?? "",
      slug: type?.slug ?? "",
      import_aliases: listToRows(type?.import_aliases),
      mercadolivre_category: type?.mercadolivre_category ?? "",
      is_residential: type?.is_residential ?? true,
      is_active: type?.is_active ?? true,
      sort_order: type?.sort_order ?? 0,
    },
  });

  const onSubmit = handleSubmit(async (v) => {
    const body = { ...v, import_aliases: rowsToList(v.import_aliases) };
    const r = await saveResource<PropertyTypeDetail>("property-types", type?.id ?? null, body, ["/tipos-de-imovel"]);
    handleResult(r, setError, () => {
      router.push("/tipos-de-imovel");
      router.refresh();
    });
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-6">
      <FormSection title="Tipo de imóvel">
        <Field id="name" label="Nome" error={errors.name?.message} required>
          <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
        </Field>
        <Field id="slug" label="Slug" error={errors.slug?.message} hint="Deixe em branco para gerar a partir do nome.">
          <Input id="slug" placeholder="gerado automaticamente" {...register("slug")} aria-invalid={!!errors.slug} />
        </Field>
        <Field id="mercadolivre_category" label="Categoria no Mercado Livre" error={errors.mercadolivre_category?.message} hint="Código da categoria usado na exportação (opcional).">
          <Input id="mercadolivre_category" {...register("mercadolivre_category")} aria-invalid={!!errors.mercadolivre_category} />
        </Field>
        <Field id="sort_order" label="Ordem de exibição" error={errors.sort_order?.message}>
          <Input id="sort_order" type="number" min="0" {...register("sort_order", { valueAsNumber: true })} aria-invalid={!!errors.sort_order} />
        </Field>
        <SwitchField control={control} name="is_residential" label="Residencial" texts={["Sim: exibe quartos, suítes e banheiros", "Não: imóvel comercial/terreno"]} />
        <SwitchField control={control} name="is_active" label="Status" texts={["Ativo", "Inativo"]} />
        <Field id="import_aliases" label="Nomes aceitos na importação XML" error={errors.import_aliases?.message} hint="Um por linha." className="sm:col-span-2">
          <Textarea id="import_aliases" rows={4} {...register("import_aliases")} aria-invalid={!!errors.import_aliases} />
        </Field>
      </FormSection>
      <FormFooter backHref="/tipos-de-imovel" saving={isSubmitting} />
    </form>
  );
}
