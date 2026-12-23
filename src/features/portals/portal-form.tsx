"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm, useWatch, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { applyErrors, errorMessage } from "@/components/form/helpers";
import { SelectLookup } from "@/components/form/select-lookup";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PhoneInput } from "@/components/form/masked-inputs";
import { ImageField } from "@/features/common/image-field";
import { SwitchField } from "@/features/common/switch-field";
import { rowsToList, listToRows } from "@/features/common/helpers";
import { saveResource, saveResourceMultipart } from "@/lib/actions/crud";
import type { LookupOption } from "@/lib/api/types";
import { maskPhone } from "@/lib/utils/masks";
import { portalSchema, type PortalForm as Values } from "./schemas";
import { PORTAL_IMAGES, WATERMARK_POSITIONS, IMAGE_LABEL, type PortalDetail } from "./types";

interface Props {
  portal: PortalDetail | null;
  /** Cidades ativas (`cities/lookup/`). */
  cities: LookupOption[];
  /** Portais ativos (`portals/lookup/`), já sem o próprio portal. */
  portals: LookupOption[];
}

export function PortalForm({ portal, cities, portals }: Props) {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(portalSchema),
    defaultValues: {
      slug: portal?.slug ?? "",
      name: portal?.name ?? "",
      domain: portal?.domain ?? "",
      extra_domains: listToRows(portal?.extra_domains),
      is_active: portal?.is_active ?? true,
      main_city: portal?.main_city ?? "",
      show_city_filter: portal?.show_city_filter ?? false,
      cities: portal?.cities ?? [],
      combined_portals: portal?.combined_portals ?? [],
      email: portal?.email ?? "",
      signup_notification_email: portal?.signup_notification_email ?? "",
      phone: maskPhone(portal?.phone ?? ""),
      whatsapp: maskPhone(portal?.whatsapp ?? ""),
      address: portal?.address ?? "",
      seo_title: portal?.seo_title ?? "",
      seo_description: portal?.seo_description ?? "",
      seo_keywords: portal?.seo_keywords ?? "",
      about_text: portal?.about_text ?? "",
      facebook_url: portal?.facebook_url ?? "",
      instagram_url: portal?.instagram_url ?? "",
      ga4_measurement_id: portal?.ga4_measurement_id ?? "",
      recaptcha_site_key: portal?.recaptcha_site_key ?? "",
      logo: null,
      logo_mobile: null,
      og_image: null,
      watermark: null,
      remove_logo: false,
      remove_logo_mobile: false,
      remove_og_image: false,
      remove_watermark: false,
      primary_color: portal?.primary_color ?? "",
      secondary_color: portal?.secondary_color ?? "",
      realtors_page_slug: portal?.realtors_page_slug ?? "imobiliarias",
      results_per_page: portal?.results_per_page ?? 30,
      thumbnail_max_width: portal?.thumbnail_max_width ?? 360,
      thumbnail_max_height: portal?.thumbnail_max_height ?? 230,
      watermark_position: portal?.watermark_position ?? 9,
      menu_items: (portal?.menu_items ?? []).map((m) => ({ label: m.label, path: m.path, sort_order: m.sort_order, is_active: m.is_active })),
    },
  });
  const { register, handleSubmit, control, setError, setValue, formState: { errors, isSubmitting } } = form;
  const menu = useFieldArray({ control, name: "menu_items" });
  const removed = useWatch({ control, name: ["remove_logo", "remove_logo_mobile", "remove_og_image", "remove_watermark"] });

  const onSubmit = handleSubmit(async (v) => {
    const { logo, logo_mobile, og_image, watermark, remove_logo, remove_logo_mobile, remove_og_image, remove_watermark, extra_domains, menu_items, ...rest } = v;
    const body: Record<string, unknown> = {
      ...rest,
      main_city: rest.main_city || null,
      extra_domains: rowsToList(extra_domains),
      menu_items: menu_items.map((m, i) => ({ ...m, sort_order: i })),
    };
    // Imagens marcadas para remoção vão como `null` no JSON; novas imagens vão depois em multipart.
    const files: Array<[string, File | null]> = [["logo", logo], ["logo_mobile", logo_mobile], ["og_image", og_image], ["watermark", watermark]];
    const remove: Record<string, boolean> = { logo: remove_logo, logo_mobile: remove_logo_mobile, og_image: remove_og_image, watermark: remove_watermark };
    for (const [field, file] of files) if (remove[field] && !file) body[field] = null;

    const r = await saveResource<PortalDetail>("portals", portal?.id ?? null, body, ["/portais"]);
    if (!r.ok) {
      applyErrors(setError, r);
      toast.error(errorMessage(r));
      return;
    }
    const id = portal?.id ?? r.data?.id;
    const newFiles = files.filter((a): a is [string, File] => a[1] instanceof File);
    if (newFiles.length && id) {
      const fd = new FormData();
      for (const [field, file] of newFiles) fd.append(field, file);
      const r2 = await saveResourceMultipart<PortalDetail>("portals", id, fd, ["/portais", `/portais/${id}`]);
      if (!r2.ok) {
        applyErrors(setError, r2);
        toast.error(`Dados salvos, mas houve erro ao enviar as imagens: ${errorMessage(r2)}`);
        if (!portal) router.push(`/portais/${id}`);
        return;
      }
    }
    toast.success(r.message ?? "Portal salvo.");
    router.push("/portais");
    router.refresh();
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-4xl flex-col gap-6">
      <FormSection title="Identidade" description="Nome, domínio e abrangência geográfica do portal.">
        <Field id="name" label="Nome" error={errors.name?.message} required>
          <Input id="name" maxLength={100} {...register("name")} aria-invalid={!!errors.name} />
        </Field>
        <Field id="slug" label="Slug" error={errors.slug?.message} hint="Identificador único (ex.: imoveis-rio)." required>
          <Input id="slug" maxLength={40} {...register("slug")} aria-invalid={!!errors.slug} />
        </Field>
        <Field id="domain" label="Domínio principal" error={errors.domain?.message} hint="Sem protocolo, ex.: www.portal.com.br" required>
          <Input id="domain" maxLength={120} {...register("domain")} aria-invalid={!!errors.domain} />
        </Field>
        <SwitchField control={control} name="is_active" label="Status" texts={["Ativo", "Inativo"]} />
        <Field id="extra_domains" label="Domínios adicionais" error={errors.extra_domains?.message} hint="Um por linha. Redirecionam para o domínio principal." className="sm:col-span-2">
          <Textarea id="extra_domains" rows={3} {...register("extra_domains")} aria-invalid={!!errors.extra_domains} />
        </Field>
        <Field id="main_city" label="Cidade principal" error={errors.main_city?.message} hint="Sem cidade, o site fala em “Região Serrana do RJ”.">
          <Controller
            control={control}
            name="main_city"
            render={({ field }) => (
              <SelectLookup id="main_city" resource="cities" initialOptions={cities} value={field.value || null} onChange={(v) => field.onChange(v ?? "")} emptyLabel="Nenhuma (Região Serrana do RJ)" placeholder="Selecione a cidade…" />
            )}
          />
        </Field>
        <SwitchField control={control} name="show_city_filter" label="Filtro de cidade na busca" texts={["Exibir filtro de cidade", "Ocultar filtro de cidade"]} />
        <Controller
          control={control}
          name="cities"
          render={({ field }) => (
            <CheckboxList
              id="cities"
              label="Cidades atendidas"
              hint="Cidades cujos imóveis aparecem neste portal."
              options={cities}
              value={field.value}
              onChange={field.onChange}
              empty="Nenhuma cidade ativa cadastrada."
              error={errors.cities?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="combined_portals"
          render={({ field }) => (
            <CheckboxList
              id="combined_portals"
              label="Portais combinados"
              hint="Os imóveis destes portais também são exibidos aqui."
              options={portals}
              value={field.value}
              onChange={field.onChange}
              empty="Nenhum outro portal ativo."
              error={errors.combined_portals?.message}
            />
          )}
        />
      </FormSection>

      <FormSection title="Contato">
        <Field id="email" label="E-mail" error={errors.email?.message} required>
          <Input id="email" type="email" maxLength={120} {...register("email")} aria-invalid={!!errors.email} />
        </Field>
        <Field
          id="signup_notification_email"
          label="E-mail para leads de cadastro"
          error={errors.signup_notification_email?.message}
          hint="Recebe o aviso de cada novo anunciante cadastrado pelo site. Vazio: usa o e-mail do portal."
        >
          <Input
            id="signup_notification_email"
            type="email"
            maxLength={120}
            {...register("signup_notification_email")}
            aria-invalid={!!errors.signup_notification_email}
          />
        </Field>
        <Field id="phone" label="Telefone" error={errors.phone?.message}>
          <PhoneInput id="phone" {...register("phone")} aria-invalid={!!errors.phone} />
        </Field>
        <Field id="whatsapp" label="WhatsApp" error={errors.whatsapp?.message} hint="Com DDD, ex.: 21999990000">
          <PhoneInput id="whatsapp" {...register("whatsapp")} aria-invalid={!!errors.whatsapp} />
        </Field>
        <Field id="address" label="Endereço" error={errors.address?.message}>
          <Input id="address" maxLength={300} {...register("address")} aria-invalid={!!errors.address} />
        </Field>
      </FormSection>

      <FormSection title="SEO">
        <Field id="seo_title" label="Título (title)" error={errors.seo_title?.message} required className="sm:col-span-2">
          <Input id="seo_title" maxLength={200} {...register("seo_title")} aria-invalid={!!errors.seo_title} />
        </Field>
        <Field id="seo_description" label="Descrição (meta description)" error={errors.seo_description?.message} hint="Até 320 caracteres." required className="sm:col-span-2">
          <Textarea id="seo_description" rows={2} maxLength={320} {...register("seo_description")} aria-invalid={!!errors.seo_description} />
        </Field>
        <Field id="seo_keywords" label="Palavras-chave" error={errors.seo_keywords?.message} hint="Separadas por vírgula." className="sm:col-span-2">
          <Textarea id="seo_keywords" rows={2} {...register("seo_keywords")} aria-invalid={!!errors.seo_keywords} />
        </Field>
        <Field id="about_text" label="Texto “Sobre”" error={errors.about_text?.message} className="sm:col-span-2">
          <Textarea id="about_text" rows={6} {...register("about_text")} aria-invalid={!!errors.about_text} />
        </Field>
      </FormSection>

      <FormSection title="Redes e tracking">
        <Field id="facebook_url" label="Facebook" error={errors.facebook_url?.message}>
          <Input id="facebook_url" type="url" placeholder="https://facebook.com/…" {...register("facebook_url")} aria-invalid={!!errors.facebook_url} />
        </Field>
        <Field id="instagram_url" label="Instagram" error={errors.instagram_url?.message}>
          <Input id="instagram_url" type="url" placeholder="https://instagram.com/…" {...register("instagram_url")} aria-invalid={!!errors.instagram_url} />
        </Field>
        <Field id="ga4_measurement_id" label="Google Analytics 4 (Measurement ID)" error={errors.ga4_measurement_id?.message} hint="Ex.: G-XXXXXXXXXX">
          <Input id="ga4_measurement_id" maxLength={30} {...register("ga4_measurement_id")} aria-invalid={!!errors.ga4_measurement_id} />
        </Field>
        <Field id="recaptcha_site_key" label="reCAPTCHA (site key)" error={errors.recaptcha_site_key?.message} hint="A chave secreta fica no servidor.">
          <Input id="recaptcha_site_key" maxLength={80} {...register("recaptcha_site_key")} aria-invalid={!!errors.recaptcha_site_key} />
        </Field>
      </FormSection>

      <FormSection title="Aparência" description="Imagens e cores do tema. As imagens são enviadas após salvar os dados.">
        {PORTAL_IMAGES.map((image, i) => (
          <Controller
            key={image}
            control={control}
            name={image}
            render={({ field }) => (
              <ImageField
                id={image}
                label={IMAGE_LABEL[image].label}
                hint={IMAGE_LABEL[image].hint}
                currentUrl={portal?.[`${image}_url`]}
                file={field.value}
                onFile={field.onChange}
                removed={removed[i]}
                onRemove={(r) => setValue(`remove_${image}`, r, { shouldDirty: true })}
                error={errors[image]?.message}
              />
            )}
          />
        ))}
        <ColorField control={control} name="primary_color" label="Cor primária" error={errors.primary_color?.message} />
        <ColorField control={control} name="secondary_color" label="Cor secundária" error={errors.secondary_color?.message} />
      </FormSection>

      <FormSection title="Configurações">
        <Field id="realtors_page_slug" label="Slug da página de imobiliárias" error={errors.realtors_page_slug?.message} hint="Ex.: imobiliarias → /imobiliarias" required>
          <Input id="realtors_page_slug" maxLength={80} {...register("realtors_page_slug")} aria-invalid={!!errors.realtors_page_slug} />
        </Field>
        <Field id="results_per_page" label="Resultados por página" error={errors.results_per_page?.message} required>
          <Input id="results_per_page" type="number" min="1" {...register("results_per_page", { valueAsNumber: true })} aria-invalid={!!errors.results_per_page} />
        </Field>
        <Field id="thumbnail_max_width" label="Largura máx. da miniatura (px)" error={errors.thumbnail_max_width?.message} required>
          <Input id="thumbnail_max_width" type="number" min="1" {...register("thumbnail_max_width", { valueAsNumber: true })} aria-invalid={!!errors.thumbnail_max_width} />
        </Field>
        <Field id="thumbnail_max_height" label="Altura máx. da miniatura (px)" error={errors.thumbnail_max_height?.message} required>
          <Input id="thumbnail_max_height" type="number" min="1" {...register("thumbnail_max_height", { valueAsNumber: true })} aria-invalid={!!errors.thumbnail_max_height} />
        </Field>
        <Field id="watermark_position" label="Posição da marca d'água" error={errors.watermark_position?.message}>
          <Controller
            control={control}
            name="watermark_position"
            render={({ field }) => (
              <Select value={String(field.value)} onValueChange={(v) => field.onChange(Number(v))}>
                <SelectTrigger id="watermark_position" className="w-full" aria-invalid={!!errors.watermark_position}>
                  <SelectValue placeholder="Selecione…" />
                </SelectTrigger>
                <SelectContent>
                  {WATERMARK_POSITIONS.map((p) => <SelectItem key={p.value} value={String(p.value)}>{p.value} – {p.label}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
      </FormSection>

      <section className="rounded-xl border bg-card p-5">
        <header className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-semibold">Menu principal</h2>
            <p className="text-sm text-muted-foreground">Itens exibidos na navegação do site, na ordem abaixo.</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => menu.append({ label: "", path: "/", sort_order: menu.fields.length, is_active: true })}>
            <Plus data-icon="inline-start" /> Adicionar item
          </Button>
        </header>
        {menu.fields.length === 0 ? (
          <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">Nenhum item de menu. O site usará apenas os links padrão.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {menu.fields.map((item, i) => {
              const e = errors.menu_items?.[i];
              return (
                <li key={item.id} className="grid gap-2 rounded-lg border p-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-start">
                  <Field id={`menu_items.${i}.label`} label="Rótulo" error={e?.label?.message}>
                    <Input id={`menu_items.${i}.label`} maxLength={60} placeholder="Ex.: Imóveis à venda" {...register(`menu_items.${i}.label`)} aria-invalid={!!e?.label} />
                  </Field>
                  <Field id={`menu_items.${i}.path`} label="Caminho" error={e?.path?.message}>
                    <Input id={`menu_items.${i}.path`} maxLength={200} placeholder="/venda" {...register(`menu_items.${i}.path`)} aria-invalid={!!e?.path} />
                  </Field>
                  <Controller
                    control={control}
                    name={`menu_items.${i}.is_active`}
                    render={({ field }) => (
                      <label className="flex items-center gap-2 pt-7 text-sm">
                        <Checkbox checked={field.value} onCheckedChange={(c) => field.onChange(c === true)} /> Ativo
                      </label>
                    )}
                  />
                  <div className="flex items-center gap-1 pt-6">
                    <Button type="button" variant="ghost" size="icon-sm" aria-label="Mover para cima" disabled={i === 0} onClick={() => menu.move(i, i - 1)}>
                      <ArrowUp />
                    </Button>
                    <Button type="button" variant="ghost" size="icon-sm" aria-label="Mover para baixo" disabled={i === menu.fields.length - 1} onClick={() => menu.move(i, i + 1)}>
                      <ArrowDown />
                    </Button>
                    <Button type="button" variant="ghost" size="icon-sm" aria-label="Remover item" className="text-destructive" onClick={() => menu.remove(i)}>
                      <Trash2 />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {typeof errors.menu_items?.message === "string" && <p className="mt-2 text-xs text-destructive" role="alert">{errors.menu_items.message}</p>}
      </section>

      <FormFooter backHref="/portais" saving={isSubmitting} />
    </form>
  );
}

/** Lista de checkboxes com busca local, para seleção múltipla de lookups. */
function CheckboxList({ id, label, hint, options, value, onChange, empty, error }: {
  id: string;
  label: string;
  hint?: string;
  options: LookupOption[];
  value: string[];
  onChange: (v: string[]) => void;
  empty: string;
  error?: string;
}) {
  const [search, setSearch] = useState("");
  const selected = useMemo(() => new Set(value), [value]);
  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase("pt-BR");
    return q ? options.filter((o) => o.value.toLocaleLowerCase("pt-BR").includes(q)) : options;
  }, [options, search]);

  const toggle = (key: string, check: boolean) => {
    if (check) onChange(selected.has(key) ? value : [...value, key]);
    else onChange(value.filter((v) => v !== key));
  };

  return (
    <Field id={`${id}-busca`} label={label} hint={hint} error={error} className="sm:col-span-2">
      <div className="rounded-lg border">
        <div className="flex items-center justify-between gap-2 border-b p-2">
          <Input id={`${id}-busca`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filtrar…" className="h-8 max-w-xs" disabled={options.length === 0} />
          <span className="text-xs text-muted-foreground">{selected.size} selecionada(s)</span>
          {selected.size > 0 && (
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange([])}>Limpar</Button>
          )}
        </div>
        <div className="grid max-h-56 gap-1 overflow-y-auto p-2 sm:grid-cols-2 lg:grid-cols-3">
          {options.length === 0 && <p className="col-span-full p-2 text-sm text-muted-foreground">{empty}</p>}
          {options.length > 0 && filtered.length === 0 && <p className="col-span-full p-2 text-sm text-muted-foreground">Nenhum resultado para “{search}”.</p>}
          {filtered.map((o) => (
            <label key={o.key} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted">
              <Checkbox checked={selected.has(o.key)} onCheckedChange={(c) => toggle(o.key, c === true)} />
              <span className="truncate">{o.value}</span>
            </label>
          ))}
        </div>
      </div>
    </Field>
  );
}

/** Seletor de cor + campo hexadecimal editável (vazio = usar padrão do tema). */
function ColorField({ control, name, label, error }: { control: Control<Values>; name: "primary_color" | "secondary_color"; label: string; error?: string }) {
  return (
    <Field id={name} label={label} error={error} hint="Formato #RRGGBB. Deixe em branco para usar o padrão.">
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <div className="flex items-center gap-2">
            <input
              type="color"
              aria-label={`Escolher ${label.toLowerCase()}`}
              value={/^#[0-9a-f]{6}$/i.test(field.value) ? field.value : "#000000"}
              onChange={(e) => field.onChange(e.target.value)}
              className="size-9 shrink-0 cursor-pointer rounded-lg border bg-transparent p-0.5"
            />
            <Input id={name} value={field.value} onChange={(e) => field.onChange(e.target.value)} placeholder="#RRGGBB" maxLength={9} className="font-mono" aria-invalid={!!error} />
          </div>
        )}
      />
    </Field>
  );
}
