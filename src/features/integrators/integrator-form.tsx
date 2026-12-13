"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { Input } from "@/components/ui/input";
import { SwitchField } from "@/features/common/switch-field";
import { handleResult } from "@/features/common/submit";
import { saveResource } from "@/lib/actions/crud";
import { integratorSchema, type IntegratorForm as Values } from "./schemas";
import type { IntegratorDetail } from "./types";

export function IntegratorForm({ integrator }: { integrator: IntegratorDetail | null }) {
  const router = useRouter();
  const { register, handleSubmit, control, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(integratorSchema),
    defaultValues: { name: integrator?.name ?? "", slug: integrator?.slug ?? "", is_active: integrator?.is_active ?? true },
  });

  const onSubmit = handleSubmit(async (v) => {
    const r = await saveResource<IntegratorDetail>("integrators", integrator?.id ?? null, v, ["/integradores"]);
    handleResult(r, setError, () => {
      router.push("/integradores");
      router.refresh();
    });
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-6">
      <FormSection title="Integrador" description="Sistemas que fornecem XML/CRM de imóveis (Vista, VivaReal, Union…).">
        <Field id="name" label="Nome" error={errors.name?.message} required>
          <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
        </Field>
        <Field id="slug" label="Slug" error={errors.slug?.message} hint="Identificador único (ex.: vista)." required>
          <Input id="slug" {...register("slug")} aria-invalid={!!errors.slug} />
        </Field>
        <SwitchField control={control} name="is_active" label="Status" texts={["Ativo", "Inativo"]} />
      </FormSection>
      <FormFooter backHref="/integradores" saving={isSubmitting} />
    </form>
  );
}
