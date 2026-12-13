"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { SelectLookup } from "@/components/form/select-lookup";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SwitchField } from "@/features/common/switch-field";
import { rowsToList, listToRows } from "@/features/common/helpers";
import { handleResult } from "@/features/common/submit";
import { saveResource } from "@/lib/actions/crud";
import type { LookupOption } from "@/lib/api/types";
import { citySchema, type CityForm as Values } from "./schemas";
import type { CityDetail } from "./types";

export function CityForm({ city, states }: { city: CityDetail | null; states: LookupOption[] }) {
  const router = useRouter();
  const { register, handleSubmit, control, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(citySchema),
    defaultValues: {
      state: city?.state ?? "",
      name: city?.name ?? "",
      slug: city?.slug ?? "",
      import_aliases: listToRows(city?.import_aliases),
      is_active: city?.is_active ?? true,
    },
  });

  const onSubmit = handleSubmit(async (v) => {
    const body = { ...v, import_aliases: rowsToList(v.import_aliases) };
    const r = await saveResource<CityDetail>("cities", city?.id ?? null, body, ["/cidades"]);
    handleResult(r, setError, () => {
      router.push("/cidades");
      router.refresh();
    });
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-6">
      <FormSection title="Dados da cidade">
        <Field id="state" label="Estado" error={errors.state?.message} required>
          <Controller
            control={control}
            name="state"
            render={({ field }) => (
              <SelectLookup id="state" resource="states" initialOptions={states} value={field.value || null} onChange={(v) => field.onChange(v ?? "")} allowEmpty={false} placeholder="Selecione o estado…" />
            )}
          />
        </Field>
        <Field id="name" label="Nome" error={errors.name?.message} required>
          <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
        </Field>
        <Field id="slug" label="Slug" error={errors.slug?.message} hint="Deixe em branco para gerar a partir do nome. Único dentro do estado.">
          <Input id="slug" placeholder="gerado automaticamente" {...register("slug")} aria-invalid={!!errors.slug} />
        </Field>
        <SwitchField control={control} name="is_active" label="Status" texts={["Ativa", "Inativa"]} />
        <Field id="import_aliases" label="Nomes aceitos na importação XML" error={errors.import_aliases?.message} hint="Um por linha. Variações de grafia que devem ser reconhecidas como esta cidade." className="sm:col-span-2">
          <Textarea id="import_aliases" rows={4} {...register("import_aliases")} aria-invalid={!!errors.import_aliases} />
        </Field>
      </FormSection>
      <FormFooter backHref="/cidades" saving={isSubmitting} />
    </form>
  );
}
