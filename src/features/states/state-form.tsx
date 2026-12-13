"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { Input } from "@/components/ui/input";
import { handleResult } from "@/features/common/submit";
import { saveResource } from "@/lib/actions/crud";
import { stateSchema, type StateForm as Values } from "./schemas";
import type { StateDetail } from "./types";

export function StateForm({ state }: { state: StateDetail | null }) {
  const router = useRouter();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(stateSchema),
    defaultValues: { code: state?.code ?? "", name: state?.name ?? "" },
  });

  const onSubmit = handleSubmit(async (v) => {
    const r = await saveResource<StateDetail>("states", state?.id ?? null, v, ["/estados"]);
    handleResult(r, setError, () => {
      router.push("/estados");
      router.refresh();
    });
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-6">
      <FormSection title="Dados do estado">
        <Field id="code" label="Sigla (UF)" error={errors.code?.message} hint="Duas letras, ex.: RJ." required>
          <Input id="code" maxLength={2} className="uppercase" {...register("code")} aria-invalid={!!errors.code} />
        </Field>
        <Field id="name" label="Nome" error={errors.name?.message} required>
          <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
        </Field>
      </FormSection>
      <FormFooter backHref="/estados" saving={isSubmitting} />
    </form>
  );
}
