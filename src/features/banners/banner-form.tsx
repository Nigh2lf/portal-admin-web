"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { SelectLookup } from "@/components/form/select-lookup";
import { ImageField } from "@/features/common/image-field";
import { SwitchField } from "@/features/common/switch-field";
import { handleResult } from "@/features/common/submit";
import { saveResourceMultipart } from "@/lib/actions/crud";
import type { LookupOption } from "@/lib/api/types";
import { bannerSchema, type BannerForm as Values } from "./schemas";
import type { BannerDetail } from "./types";

export function BannerForm({ banner, portals }: { banner: BannerDetail | null; portals: LookupOption[] }) {
  const router = useRouter();
  const { handleSubmit, control, setError, setValue, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(bannerSchema(!banner)),
    defaultValues: { portal: banner?.portal ?? null, home_image: null, inner_image: null, remove_inner_image: false, is_active: banner?.is_active ?? true },
  });
  const removeInner = useWatch({ control, name: "remove_inner_image" });

  const onSubmit = handleSubmit(async (v) => {
    const fd = new FormData();
    // Vazio = sem portal (vale para todos). A API trata "" como null em multipart.
    fd.append("portal", v.portal ?? "");
    fd.append("is_active", v.is_active ? "true" : "false");
    if (v.home_image) fd.append("home_image", v.home_image);
    if (v.inner_image) fd.append("inner_image", v.inner_image);
    else if (v.remove_inner_image) fd.append("inner_image", "");
    const r = await saveResourceMultipart<BannerDetail>("banners", banner?.id ?? null, fd, ["/banners"]);
    handleResult(r, setError, () => {
      router.push("/banners");
      router.refresh();
    });
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-6">
      <FormSection title="Banner" description="Imagens de fundo do hero da home e do topo das páginas internas.">
        <Field id="portal" label="Portal" error={errors.portal?.message} hint="Deixe em branco para valer em todos os portais.">
          <Controller
            control={control}
            name="portal"
            render={({ field }) => (
              <SelectLookup id="portal" resource="portals" initialOptions={portals} value={field.value} onChange={field.onChange} placeholder="Todos os portais" />
            )}
          />
        </Field>
        <SwitchField control={control} name="is_active" label="Status" texts={["Ativo", "Inativo"]} />
        <Controller
          control={control}
          name="home_image"
          render={({ field }) => (
            <ImageField
              id="home_image"
              label="Imagem da home (hero)"
              currentUrl={banner?.home_image_url}
              file={field.value}
              onFile={field.onChange}
              error={errors.home_image?.message}
              hint={banner ? "Selecione um arquivo apenas para substituir a imagem atual." : "Imagem larga, em alta resolução."}
              required={!banner}
              className="sm:col-span-2"
            />
          )}
        />
        <Controller
          control={control}
          name="inner_image"
          render={({ field }) => (
            <ImageField
              id="inner_image"
              label="Imagem das páginas internas"
              currentUrl={banner?.inner_image_url}
              file={field.value}
              onFile={field.onChange}
              removed={removeInner}
              onRemove={(r) => setValue("remove_inner_image", r, { shouldDirty: true })}
              error={errors.inner_image?.message}
              hint="Opcional. Quando ausente, o portal usa a imagem da home."
              className="sm:col-span-2"
            />
          )}
        />
      </FormSection>
      <FormFooter backHref="/banners" saving={isSubmitting} />
    </form>
  );
}
