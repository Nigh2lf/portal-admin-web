"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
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
import { neighborhoodSchema, type NeighborhoodForm as Values } from "./schemas";
import type { NeighborhoodDetail } from "./types";

interface Props {
  neighborhood: NeighborhoodDetail | null;
  states: LookupOption[];
  /** UUID do estado da cidade atual (a API só devolve `state_code` no bairro). */
  initialState: string | null;
}

export function NeighborhoodForm({ neighborhood, states, initialState }: Props) {
  const router = useRouter();
  const { register, handleSubmit, control, setError, setValue, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(neighborhoodSchema),
    defaultValues: {
      state: initialState ?? "",
      city: neighborhood?.city ?? "",
      name: neighborhood?.name ?? "",
      slug: neighborhood?.slug ?? "",
      import_aliases: listToRows(neighborhood?.import_aliases),
      is_active: neighborhood?.is_active ?? true,
    },
  });
  const state = useWatch({ control, name: "state" });

  const onSubmit = handleSubmit(async (v) => {
    const { state: _e, ...rest } = v;
    void _e;
    const body = { ...rest, import_aliases: rowsToList(v.import_aliases) };
    const r = await saveResource<NeighborhoodDetail>("neighborhoods", neighborhood?.id ?? null, body, ["/bairros"]);
    handleResult(r, setError, () => {
      router.push("/bairros");
      router.refresh();
    });
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-6">
      <FormSection title="Localização">
        <Field id="state" label="Estado" hint="Filtra a lista de cidades.">
          <Controller
            control={control}
            name="state"
            render={({ field }) => (
              <SelectLookup
                id="state"
                resource="states"
                initialOptions={states}
                value={field.value || null}
                onChange={(v) => {
                  field.onChange(v ?? "");
                  setValue("city", "", { shouldDirty: true });
                }}
                allowEmpty={false}
                placeholder="Selecione o estado…"
              />
            )}
          />
        </Field>
        <Field id="city" label="Cidade" error={errors.city?.message} required>
          <Controller
            control={control}
            name="city"
            render={({ field }) => (
              <SelectLookup
                id="city"
                resource="cities"
                params={state ? { state } : undefined}
                value={field.value || null}
                onChange={(v) => field.onChange(v ?? "")}
                allowEmpty={false}
                placeholder={state ? "Selecione a cidade…" : "Selecione o estado primeiro"}
                disabled={!state}
              />
            )}
          />
        </Field>
      </FormSection>

      <FormSection title="Dados do bairro">
        <Field id="name" label="Nome" error={errors.name?.message} required>
          <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
        </Field>
        <Field id="slug" label="Slug" error={errors.slug?.message} hint="Deixe em branco para gerar a partir do nome. Único dentro da cidade.">
          <Input id="slug" placeholder="gerado automaticamente" {...register("slug")} aria-invalid={!!errors.slug} />
        </Field>
        <SwitchField control={control} name="is_active" label="Status" texts={["Ativo", "Inativo"]} />
        <Field id="import_aliases" label="Nomes aceitos na importação XML" error={errors.import_aliases?.message} hint="Um por linha." className="sm:col-span-2">
          <Textarea id="import_aliases" rows={4} {...register("import_aliases")} aria-invalid={!!errors.import_aliases} />
        </Field>
      </FormSection>
      <FormFooter backHref="/bairros" saving={isSubmitting} />
    </form>
  );
}
