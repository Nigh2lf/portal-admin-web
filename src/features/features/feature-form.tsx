"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { listToRows, rowsToList } from "@/features/common/helpers";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SwitchField } from "@/features/common/switch-field";
import { handleResult } from "@/features/common/submit";
import { saveResource } from "@/lib/actions/crud";
import { featureSchema, type FeatureForm as Values } from "./schemas";
import { SCOPES, type FeatureDetail } from "./types";

export function FeatureForm({ feature }: { feature: FeatureDetail | null }) {
  const router = useRouter();
  const { register, handleSubmit, control, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(featureSchema),
    defaultValues: {
      scope: feature?.scope ?? "PROPERTY",
      name: feature?.name ?? "",
      slug: feature?.slug ?? "",
      import_aliases: listToRows(feature?.import_aliases),
      is_active: feature?.is_active ?? true,
      sort_order: feature?.sort_order ?? 0,
    },
  });

  const onSubmit = handleSubmit(async (v) => {
    const body = { ...v, import_aliases: rowsToList(v.import_aliases) };
    const r = await saveResource<FeatureDetail>("features", feature?.id ?? null, body, ["/caracteristicas"]);
    handleResult(r, setError, () => {
      router.push("/caracteristicas");
      router.refresh();
    });
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-6">
      <FormSection title="Escopo" description="Define se a característica pertence ao imóvel ou ao condomínio.">
        <Controller
          control={control}
          name="scope"
          render={({ field }) => (
            <RadioGroup value={field.value} onValueChange={field.onChange} className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
              {SCOPES.map((e) => (
                <label key={e.value} htmlFor={`scope-${e.value}`} className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent">
                  <RadioGroupItem id={`scope-${e.value}`} value={e.value} className="mt-0.5" />
                  <span>
                    <span className="block font-medium">{e.label}</span>
                    <span className="block text-sm text-muted-foreground">{e.description}</span>
                  </span>
                </label>
              ))}
            </RadioGroup>
          )}
        />
        {errors.scope?.message && <p className="text-xs text-destructive sm:col-span-2" role="alert">{errors.scope.message}</p>}
      </FormSection>

      <FormSection title="Característica">
        <Field id="name" label="Nome" error={errors.name?.message} required>
          <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
        </Field>
        <Field id="slug" label="Slug" error={errors.slug?.message} hint="Deixe em branco para gerar a partir do nome. Único dentro do escopo.">
          <Input id="slug" placeholder="gerado automaticamente" {...register("slug")} aria-invalid={!!errors.slug} />
        </Field>
        <Field id="sort_order" label="Ordem de exibição" error={errors.sort_order?.message}>
          <Input id="sort_order" type="number" min="0" {...register("sort_order", { valueAsNumber: true })} aria-invalid={!!errors.sort_order} />
        </Field>
        <SwitchField control={control} name="is_active" label="Status" texts={["Ativa", "Inativa"]} />
        <Field
          id="import_aliases"
          label="Nomes aceitos na importação XML"
          error={errors.import_aliases?.message}
          hint="Um por linha. Outros nomes que os feeds usam para esta característica (ex.: Sacada, Balcony). Acentos e maiúsculas não importam."
          className="sm:col-span-2"
        >
          <Textarea id="import_aliases" rows={4} {...register("import_aliases")} aria-invalid={!!errors.import_aliases} />
        </Field>
      </FormSection>
      <FormFooter backHref="/caracteristicas" saving={isSubmitting} />
    </form>
  );
}
