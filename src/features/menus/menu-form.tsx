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
import { saveResource } from "@/lib/actions/crud";
import type { MenuItemDetail } from "./types";

const schema = z.object({
  portal: z.string().min(1, "Selecione o portal."),
  label: z.string().trim().min(1, "Informe o rótulo.").max(60, "Máximo de 60 caracteres."),
  path: z
    .string()
    .trim()
    .min(1, "Informe o caminho.")
    .refine((v) => v.startsWith("/") || /^https?:\/\//.test(v), "Comece com / (ex.: /imoveis) ou informe uma URL completa."),
  sort_order: z.number({ error: "Informe um número inteiro." }).int().min(0, "Não pode ser negativo."),
  is_active: z.boolean(),
});
type Values = z.infer<typeof schema>;

export function MenuForm({ item, initialPortal }: { item: MenuItemDetail | null; initialPortal?: string }) {
  const router = useRouter();
  const { register, control, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      portal: item?.portal ?? initialPortal ?? "",
      label: item?.label ?? "",
      path: item?.path ?? "/",
      sort_order: item?.sort_order ?? 0,
      is_active: item?.is_active ?? true,
    },
  });

  const onSubmit = handleSubmit(async (v) => {
    const r = await saveResource<MenuItemDetail>("portal-menu-items", item?.id ?? null, v, ["/menus"]);
    if (r.ok) {
      toast.success(r.message);
      router.push(`/menus?portal=${v.portal}`);
      router.refresh();
    } else {
      applyErrors(setError, r);
      toast.error(errorMessage(r));
    }
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-2xl flex-col gap-6">
      <FormSection title="Item de menu" description="Aparece no cabeçalho do site do portal, na ordem definida.">
        <Field id="portal" label="Portal" error={errors.portal?.message} required className="sm:col-span-2">
          <Controller control={control} name="portal" render={({ field }) => (
            <SelectLookup id="portal" resource="portals" value={field.value || null} onChange={(v) => field.onChange(v ?? "")} allowEmpty={false} placeholder="Selecione o portal" />
          )} />
        </Field>
        <Field id="label" label="Rótulo" error={errors.label?.message} required>
          <Input id="label" maxLength={60} placeholder="Ex.: Imóveis" {...register("label")} aria-invalid={!!errors.label} />
        </Field>
        <Field id="path" label="Caminho" error={errors.path?.message} hint="Rota do site (/imoveis) ou URL completa." required>
          <Input id="path" maxLength={200} placeholder="/imoveis" {...register("path")} aria-invalid={!!errors.path} />
        </Field>
        <Field id="sort_order" label="Ordem" error={errors.sort_order?.message} hint="Menor aparece primeiro.">
          <Input id="sort_order" type="number" min={0} step={1} {...register("sort_order", { valueAsNumber: true })} aria-invalid={!!errors.sort_order} />
        </Field>
        <Field id="is_active" label="Status">
          <Controller control={control} name="is_active" render={({ field }) => (
            <label className="flex h-9 items-center gap-3 text-sm">
              <Switch id="is_active" checked={field.value} onCheckedChange={field.onChange} />
              {field.value ? "Visível no site" : "Oculto"}
            </label>
          )} />
        </Field>
      </FormSection>
      <FormFooter backHref="/menus" saving={isSubmitting} />
    </form>
  );
}
