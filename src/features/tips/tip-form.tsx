"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { applyErrors, errorMessage } from "@/components/form/helpers";
import { SelectLookup } from "@/components/form/select-lookup";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { datetimeLocalToIso, isoToDatetimeLocal } from "@/features/shared/dates";
import { saveResource } from "@/lib/actions/crud";
import type { TipDetail } from "./types";

const schema = z.object({
  portal: z.string().nullable(),
  title: z.string().trim().min(2, "Informe o título.").max(150, "Máximo de 150 caracteres."),
  body: z.string().trim().min(1, "Informe o conteúdo."),
  is_active: z.boolean(),
  published_at: z.string(),
  sort_order: z.number({ error: "Informe um número inteiro." }).int("Informe um número inteiro.").min(0, "Não pode ser negativo."),
});
type Values = z.infer<typeof schema>;

export function TipForm({ tip }: { tip: TipDetail | null }) {
  const router = useRouter();
  const { register, control, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      portal: tip?.portal ?? null,
      title: tip?.title ?? "",
      body: tip?.body ?? "",
      is_active: tip?.is_active ?? true,
      published_at: isoToDatetimeLocal(tip?.published_at),
      sort_order: tip?.sort_order ?? 0,
    },
  });

  const onSubmit = handleSubmit(async (v) => {
    const body = { ...v, published_at: datetimeLocalToIso(v.published_at) };
    const r = await saveResource<TipDetail>("tips", tip?.id ?? null, body, ["/dicas"]);
    if (r.ok) {
      toast.success(r.message);
      router.push("/dicas");
      router.refresh();
    } else {
      applyErrors(setError, r);
      toast.error(errorMessage(r));
    }
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-6">
      <FormSection title="Dica">
        <Field id="title" label="Título" error={errors.title?.message} required className="sm:col-span-2">
          <Input id="title" {...register("title")} aria-invalid={!!errors.title} />
        </Field>
        <Field id="portal" label="Portal" error={errors.portal?.message} hint="Deixe em branco para exibir em todos os portais.">
          <Controller
            control={control}
            name="portal"
            render={({ field }) => <SelectLookup id="portal" resource="portals" value={field.value} onChange={field.onChange} placeholder="Todos os portais" />}
          />
        </Field>
        <Field id="sort_order" label="Ordem" error={errors.sort_order?.message} hint="Menor número aparece primeiro.">
          <Input id="sort_order" type="number" min={0} step={1} {...register("sort_order", { valueAsNumber: true })} aria-invalid={!!errors.sort_order} />
        </Field>
        <Field id="body" label="Conteúdo" error={errors.body?.message} required hint="Aceita HTML simples (parágrafos, negrito, links)." className="sm:col-span-2">
          <Textarea id="body" rows={10} className="min-h-48 font-mono text-sm" {...register("body")} aria-invalid={!!errors.body} />
        </Field>
      </FormSection>

      <FormSection title="Publicação">
        <Field id="published_at" label="Publicada em" error={errors.published_at?.message} hint="Opcional. Data e hora de publicação.">
          <Input id="published_at" type="datetime-local" {...register("published_at")} aria-invalid={!!errors.published_at} />
        </Field>
        <Field id="is_active" label="Status">
          <Controller
            control={control}
            name="is_active"
            render={({ field }) => (
              <label className="flex h-8 items-center gap-3 text-sm">
                <Switch id="is_active" checked={field.value} onCheckedChange={field.onChange} />
                {field.value ? "Ativa: visível no portal" : "Inativa: oculta"}
              </label>
            )}
          />
        </Field>
      </FormSection>

      <FormFooter backHref="/dicas" saving={isSubmitting} />
    </form>
  );
}
