"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { Input } from "@/components/ui/input";
import { MoneyInput } from "@/components/form/masked-inputs";
import { SwitchField } from "@/features/common/switch-field";
import { toNumberOrNull } from "@/features/common/helpers";
import { handleResult } from "@/features/common/submit";
import { saveResource } from "@/lib/actions/crud";
import { planSchema, type PlanForm as Values } from "./schemas";
import type { PlanDetail } from "./types";

export function PlanForm({ plan }: { plan: PlanDetail | null }) {
  const router = useRouter();
  const { register, handleSubmit, control, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(planSchema),
    defaultValues: {
      name: plan?.name ?? "",
      slug: plan?.slug ?? "",
      monthly_price: toNumberOrNull(plan?.monthly_price),
      property_limit: plan?.property_limit ?? 0,
      photo_limit: plan?.photo_limit ?? 0,
      featured_limit: plan?.featured_limit ?? 0,
      has_realtor_page: plan?.has_realtor_page ?? false,
      receives_property_requests: plan?.receives_property_requests ?? false,
      has_hotsite: plan?.has_hotsite ?? false,
      is_owner_only: plan?.is_owner_only ?? false,
      is_recommended: plan?.is_recommended ?? false,
      is_active: plan?.is_active ?? true,
      sort_order: plan?.sort_order ?? 0,
    },
  });

  const onSubmit = handleSubmit(async (v) => {
    const r = await saveResource<PlanDetail>("plans", plan?.id ?? null, v, ["/planos"]);
    handleResult(r, setError, () => {
      router.push("/planos");
      router.refresh();
    });
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-6">
      <FormSection title="Plano">
        <Field id="name" label="Nome" error={errors.name?.message} required>
          <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
        </Field>
        <Field id="slug" label="Slug" error={errors.slug?.message} hint="Identificador único usado em URLs." required>
          <Input id="slug" {...register("slug")} aria-invalid={!!errors.slug} />
        </Field>
        <Field id="monthly_price" label="Mensalidade (R$)" error={errors.monthly_price?.message} hint="Deixe em branco para exibir “sob consulta”.">
          <Controller
            control={control}
            name="monthly_price"
            render={({ field }) => (
              <MoneyInput id="monthly_price" placeholder="Sob consulta" value={field.value} onChange={field.onChange} onBlur={field.onBlur} aria-invalid={!!errors.monthly_price} />
            )}
          />
        </Field>
        <Field id="sort_order" label="Ordem de exibição" error={errors.sort_order?.message}>
          <Input id="sort_order" type="number" min="0" {...register("sort_order", { valueAsNumber: true })} aria-invalid={!!errors.sort_order} />
        </Field>
        <SwitchField control={control} name="is_active" label="Status" texts={["Ativo", "Inativo"]} />
        <SwitchField control={control} name="is_recommended" label="Plano recomendado" texts={["Destacado como recomendado", "Sem destaque"]} />
      </FormSection>

      <FormSection title="Limites">
        <Field id="property_limit" label="Limite de imóveis" error={errors.property_limit?.message} required>
          <Input id="property_limit" type="number" min="0" {...register("property_limit", { valueAsNumber: true })} aria-invalid={!!errors.property_limit} />
        </Field>
        <Field id="photo_limit" label="Fotos por imóvel" error={errors.photo_limit?.message} required>
          <Input id="photo_limit" type="number" min="0" {...register("photo_limit", { valueAsNumber: true })} aria-invalid={!!errors.photo_limit} />
        </Field>
        <Field id="featured_limit" label="Imóveis em destaque" error={errors.featured_limit?.message}>
          <Input id="featured_limit" type="number" min="0" {...register("featured_limit", { valueAsNumber: true })} aria-invalid={!!errors.featured_limit} />
        </Field>
      </FormSection>

      <FormSection title="Recursos incluídos">
        <SwitchField control={control} name="has_realtor_page" label="Página da imobiliária" />
        <SwitchField control={control} name="receives_property_requests" label="Recebe encomendas de imóveis" />
        <SwitchField control={control} name="has_hotsite" label="Hotsite" />
        <SwitchField control={control} name="is_owner_only" label="Exclusivo para proprietários" texts={["Sim, só proprietários", "Não"]} />
      </FormSection>

      <FormFooter backHref="/planos" saving={isSubmitting} />
    </form>
  );
}
