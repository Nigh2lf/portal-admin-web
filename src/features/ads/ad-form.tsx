"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { SelectLookup } from "@/components/form/select-lookup";
import { Input } from "@/components/ui/input";
import { ImageField } from "@/features/common/image-field";
import { SwitchField } from "@/features/common/switch-field";
import { toDatetimeLocal } from "@/features/common/helpers";
import { handleResult } from "@/features/common/submit";
import { saveResourceMultipart } from "@/lib/actions/crud";
import type { LookupOption } from "@/lib/api/types";
import { adSchema, type AdForm as Values } from "./schemas";
import type { AdDetail } from "./types";

interface Props {
  ad: AdDetail | null;
  portals: LookupOption[];
  adSpaces: LookupOption[];
}

export function AdForm({ ad, portals, adSpaces }: Props) {
  const router = useRouter();
  const { register, handleSubmit, control, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(adSchema(!ad)),
    defaultValues: {
      portal: ad?.portal ?? "",
      placement: ad?.placement ?? "",
      name: ad?.name ?? "",
      image: null,
      link_url: ad?.link_url ?? "",
      open_in_new_tab: ad?.open_in_new_tab ?? false,
      starts_at: toDatetimeLocal(ad?.starts_at),
      ends_at: toDatetimeLocal(ad?.ends_at),
      is_active: ad?.is_active ?? true,
    },
  });

  const onSubmit = handleSubmit(async (v) => {
    const fd = new FormData();
    fd.append("portal", v.portal);
    fd.append("placement", v.placement);
    fd.append("name", v.name);
    fd.append("link_url", v.link_url);
    fd.append("open_in_new_tab", v.open_in_new_tab ? "true" : "false");
    fd.append("starts_at", v.starts_at);
    fd.append("ends_at", v.ends_at);
    fd.append("is_active", v.is_active ? "true" : "false");
    if (v.image) fd.append("image", v.image);
    const r = await saveResourceMultipart<AdDetail>("ads", ad?.id ?? null, fd, ["/anuncios"]);
    handleResult(r, setError, () => {
      router.push("/anuncios");
      router.refresh();
    });
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-6">
      <FormSection title="Onde exibir">
        <Field id="portal" label="Portal" error={errors.portal?.message} required>
          <Controller
            control={control}
            name="portal"
            render={({ field }) => (
              <SelectLookup id="portal" resource="portals" initialOptions={portals} value={field.value || null} onChange={(v) => field.onChange(v ?? "")} allowEmpty={false} placeholder="Selecione o portal…" />
            )}
          />
        </Field>
        <Field id="placement" label="Espaço publicitário" error={errors.placement?.message} required>
          <Controller
            control={control}
            name="placement"
            render={({ field }) => (
              <SelectLookup id="placement" resource="ad-placements" initialOptions={adSpaces} value={field.value || null} onChange={(v) => field.onChange(v ?? "")} allowEmpty={false} placeholder="Selecione o espaço…" />
            )}
          />
        </Field>
      </FormSection>

      <FormSection title="Anúncio">
        <Field id="name" label="Nome" error={errors.name?.message} hint="Identificação interna do anúncio." required>
          <Input id="name" maxLength={100} {...register("name")} aria-invalid={!!errors.name} />
        </Field>
        <Field id="link_url" label="Link de destino" error={errors.link_url?.message} hint="Opcional. Ex.: https://anunciante.com.br">
          <Input id="link_url" type="url" placeholder="https://" {...register("link_url")} aria-invalid={!!errors.link_url} />
        </Field>
        <Controller
          control={control}
          name="image"
          render={({ field }) => (
            <ImageField
              id="image"
              label="Imagem"
              currentUrl={ad?.image_url}
              file={field.value}
              onFile={field.onChange}
              error={errors.image?.message}
              hint={ad ? "Selecione um arquivo apenas para substituir a imagem atual." : "Respeite as dimensões do espaço publicitário."}
              required={!ad}
              className="sm:col-span-2"
            />
          )}
        />
        <SwitchField control={control} name="open_in_new_tab" label="Abrir link em nova aba" />
        <SwitchField control={control} name="is_active" label="Status" texts={["Ativo", "Inativo"]} />
      </FormSection>

      <FormSection title="Período de veiculação">
        <Field id="starts_at" label="Início" error={errors.starts_at?.message} required>
          <Input id="starts_at" type="datetime-local" {...register("starts_at")} aria-invalid={!!errors.starts_at} />
        </Field>
        <Field id="ends_at" label="Fim" error={errors.ends_at?.message} required>
          <Input id="ends_at" type="datetime-local" {...register("ends_at")} aria-invalid={!!errors.ends_at} />
        </Field>
      </FormSection>

      <FormFooter backHref="/anuncios" saving={isSubmitting} />
    </form>
  );
}
