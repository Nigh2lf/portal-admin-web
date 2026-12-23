"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { MoneyInput } from "@/components/form/masked-inputs";
import { SwitchField } from "@/features/common/switch-field";
import { toNumberOrNull } from "@/features/common/helpers";
import { handleResult } from "@/features/common/submit";
import { saveResource } from "@/lib/actions/crud";
import { adSpaceSchema, type AdSpaceForm as Values } from "./schemas";
import { PAGES, TYPES, type AdSpaceDetail } from "./types";

export function AdSpaceForm({ adSpace }: { adSpace: AdSpaceDetail | null }) {
  const router = useRouter();
  const { register, handleSubmit, control, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(adSpaceSchema),
    defaultValues: {
      code: adSpace?.code ?? "",
      name: adSpace?.name ?? "",
      page: adSpace?.page ?? "HOME",
      kind: adSpace?.kind ?? "HORIZONTAL",
      width: adSpace?.width ?? 728,
      height: adSpace?.height ?? 90,
      monthly_price: toNumberOrNull(adSpace?.monthly_price),
      notes: adSpace?.notes ?? "",
      is_active: adSpace?.is_active ?? true,
    },
  });

  const onSubmit = handleSubmit(async (v) => {
    const r = await saveResource<AdSpaceDetail>("ad-placements", adSpace?.id ?? null, v, ["/espacos-publicitarios"]);
    handleResult(r, setError, () => {
      router.push("/espacos-publicitarios");
      router.refresh();
    });
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-6">
      <FormSection title="Espaço publicitário">
        <Field id="code" label="Código" error={errors.code?.message} hint="Até 10 caracteres, ex.: PH1, BH1, BL1." required>
          <Input id="code" maxLength={10} className="uppercase" {...register("code")} aria-invalid={!!errors.code} />
        </Field>
        <Field id="name" label="Nome" error={errors.name?.message} required>
          <Input id="name" maxLength={60} {...register("name")} aria-invalid={!!errors.name} />
        </Field>
        <Field id="page" label="Página" error={errors.page?.message} required>
          <Controller
            control={control}
            name="page"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="page" className="w-full" aria-invalid={!!errors.page}>
                  <SelectValue placeholder="Selecione…" />
                </SelectTrigger>
                <SelectContent>
                  {PAGES.map((p) => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        <Field id="kind" label="Formato" error={errors.kind?.message} required>
          <Controller
            control={control}
            name="kind"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="kind" className="w-full" aria-invalid={!!errors.kind}>
                  <SelectValue placeholder="Selecione…" />
                </SelectTrigger>
                <SelectContent>
                  {TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        <Field id="width" label="Largura (px)" error={errors.width?.message} required>
          <Input id="width" type="number" min="1" {...register("width", { valueAsNumber: true })} aria-invalid={!!errors.width} />
        </Field>
        <Field id="height" label="Altura (px)" error={errors.height?.message} required>
          <Input id="height" type="number" min="1" {...register("height", { valueAsNumber: true })} aria-invalid={!!errors.height} />
        </Field>
        <Field id="monthly_price" label="Valor mensal (R$)" error={errors.monthly_price?.message} hint="Deixe em branco se não houver preço de tabela.">
          <Controller
            control={control}
            name="monthly_price"
            render={({ field }) => (
              <MoneyInput id="monthly_price" value={field.value} onChange={field.onChange} onBlur={field.onBlur} aria-invalid={!!errors.monthly_price} />
            )}
          />
        </Field>
        <SwitchField control={control} name="is_active" label="Status" texts={["Ativo", "Inativo"]} />
        <Field id="notes" label="Observações" error={errors.notes?.message} className="sm:col-span-2">
          <Textarea id="notes" rows={3} maxLength={200} {...register("notes")} aria-invalid={!!errors.notes} />
        </Field>
      </FormSection>
      <FormFooter backHref="/espacos-publicitarios" saving={isSubmitting} />
    </form>
  );
}
