"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown, ChevronUp, ImageOff } from "lucide-react";
import { toast } from "sonner";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { applyErrors, errorMessage } from "@/components/form/helpers";
import { SelectLookup } from "@/components/form/select-lookup";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { saveResource, saveResourceMultipart } from "@/lib/actions/crud";
import type { LookupOption } from "@/lib/api/types";
import { formatDate } from "@/lib/utils/format";
import { datetimeLocalToIso, isoToDatetimeLocal, maskDocument } from "./masks";
import { advertiserSchema, integerOrNull, type AdvertiserForm as Values } from "./schemas";
import { ADVERTISER_TYPES, type AdvertiserDetail } from "./types";

interface Props {
  advertiser: AdvertiserDetail | null;
  cities: LookupOption[];
}

type Limit = "property_limit" | "photo_limit" | "featured_limit" | "super_featured_limit";
const LIMITS: Array<{ name: Limit; label: string }> = [
  { name: "property_limit", label: "Limite de imóveis" },
  { name: "photo_limit", label: "Limite de fotos por imóvel" },
  { name: "featured_limit", label: "Limite de destaques" },
  { name: "super_featured_limit", label: "Limite de super destaques" },
];

type PortalOption = "is_published" | "notify_by_email" | "has_hotsite" | "has_realtor_page" | "receives_property_requests";
const PORTAL_OPTIONS: Array<{ name: PortalOption; label: string; hint: string }> = [
  { name: "is_published", label: "Publicado", hint: "Aparece no portal e tem os imóveis exibidos." },
  { name: "notify_by_email", label: "Notificar por e-mail", hint: "Recebe mensagens de interessados por e-mail." },
  { name: "has_hotsite", label: "Possui hotsite", hint: "Página própria com a carteira de imóveis." },
  { name: "has_realtor_page", label: "Página de imobiliária", hint: "Listado na página de imobiliárias do portal." },
  { name: "receives_property_requests", label: "Recebe encomendas", hint: "Recebe pedidos de imóveis dos visitantes." },
];

const textLimit = (n: number | null | undefined) => (n === null || n === undefined ? "" : String(n));

export function AdvertiserForm({ advertiser, cities }: Props) {
  const router = useRouter();
  const integ = advertiser?.integration ?? null;
  const [logo, setLogo] = useState<File | null>(null);
  const [previewLogo, setPreviewLogo] = useState<string | null>(null);
  const [integrationOpen, setIntegrationOpen] = useState(Boolean(integ));

  const form = useForm<Values>({
    resolver: zodResolver(advertiserSchema),
    defaultValues: {
      type: advertiser?.type ?? "AGENCY",
      name: advertiser?.name ?? "",
      slug: advertiser?.slug ?? "",
      document: advertiser ? maskDocument(advertiser.document, advertiser.type) : "",
      email: advertiser?.email ?? "",
      phone: advertiser?.phone ?? "",
      phone_secondary: advertiser?.phone_secondary ?? "",
      whatsapp: advertiser?.whatsapp ?? "",
      website: advertiser?.website ?? "",
      address: advertiser?.address ?? "",
      creci: advertiser?.creci ?? "",
      contact_name: advertiser?.contact_name ?? "",
      responsible_broker: advertiser?.responsible_broker ?? "",
      notes: advertiser?.notes ?? "",
      coupon: advertiser?.coupon ?? "",
      portal: advertiser?.portal ?? "",
      plan: advertiser?.plan ?? "",
      is_published: advertiser?.is_published ?? false,
      notify_by_email: advertiser?.notify_by_email ?? true,
      has_hotsite: advertiser?.has_hotsite ?? false,
      has_realtor_page: advertiser?.has_realtor_page ?? false,
      receives_property_requests: advertiser?.receives_property_requests ?? false,
      property_limit: textLimit(advertiser?.property_limit),
      photo_limit: textLimit(advertiser?.photo_limit),
      featured_limit: textLimit(advertiser?.featured_limit),
      super_featured_limit: textLimit(advertiser?.super_featured_limit),
      accepted_terms_at: isoToDatetimeLocal(advertiser?.accepted_terms_at),
      cities: advertiser?.cities ?? [],
      has_integration: Boolean(integ),
      integration: {
        integrator: integ?.integrator ?? null,
        xml_url: integ?.xml_url ?? "",
        xml_default_url: integ?.xml_default_url ?? "",
        api_token: "",
        vista_portal_key: "",
        vista_customer_code: "",
        vista_customer_key: "",
        vista_api_url: "",
        save_all_images: integ?.save_all_images ?? false,
        skip_thumbnails: integ?.skip_thumbnails ?? false,
        is_active: integ?.is_active ?? true,
      },
      remove_logo: false,
    },
  });
  const { register, control, handleSubmit, setError, setValue, formState: { errors, isSubmitting } } = form;
  const type = useWatch({ control, name: "type" });
  const hasIntegration = useWatch({ control, name: "has_integration" });
  const removeLogo = useWatch({ control, name: "remove_logo" });

  const chooseLogo = (file: File | null) => {
    setLogo(file);
    setPreviewLogo((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return file ? URL.createObjectURL(file) : null;
    });
    if (file) setValue("remove_logo", false);
  };

  const onSubmit = handleSubmit(async (v) => {
    const { has_integration, integration, remove_logo, document, accepted_terms_at, property_limit, photo_limit, featured_limit, super_featured_limit, ...rest } = v;
    const body: Record<string, unknown> = {
      ...rest,
      document: document.replace(/\D/g, ""),
      accepted_terms_at: datetimeLocalToIso(accepted_terms_at),
      property_limit: integerOrNull(property_limit),
      photo_limit: integerOrNull(photo_limit),
      featured_limit: integerOrNull(featured_limit),
      super_featured_limit: integerOrNull(super_featured_limit),
    };
    if (has_integration) {
      // Segredos em branco não são enviados (mantém o valor cadastrado).
      const { api_token, vista_portal_key, vista_customer_code, vista_customer_key, vista_api_url, ...publicFields } = integration;
      const secrets: Record<string, string> = { api_token, vista_portal_key, vista_customer_code, vista_customer_key, vista_api_url };
      body.integration = { ...publicFields, ...Object.fromEntries(Object.entries(secrets).filter(([, s]) => s !== "")) };
    } else if (integ) {
      body.integration = null;
    }
    if (remove_logo && !logo) body.logo = null;

    const r = await saveResource<AdvertiserDetail>("advertisers", advertiser?.id ?? null, body, ["/anunciantes"]);
    if (!r.ok) {
      applyErrors(setError, r);
      toast.error(errorMessage(r));
      return;
    }
    const id = advertiser?.id ?? r.data?.id;
    if (logo && id) {
      const fd = new FormData();
      fd.append("logo", logo);
      const rl = await saveResourceMultipart("advertisers", id, fd, ["/anunciantes"]);
      if (!rl.ok) {
        toast.warning(`Dados salvos, mas o logo não foi enviado: ${errorMessage(rl)}`);
        router.push(`/anunciantes/${id}`);
        router.refresh();
        return;
      }
    }
    toast.success(r.message);
    router.push("/anunciantes");
    router.refresh();
  });

  const currentLogo = previewLogo ?? (removeLogo ? null : (advertiser?.logo_url ?? null));

  return (
    <form onSubmit={onSubmit} className="flex max-w-4xl flex-col gap-6">
      <FormSection title="Identificação" description="Quem é o anunciante e como entrar em contato.">
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <RadioGroup value={field.value} onValueChange={field.onChange} className="grid gap-3 sm:col-span-2 sm:grid-cols-3">
              {ADVERTISER_TYPES.map((t) => (
                <label key={t.value} htmlFor={`type-${t.value}`} className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent">
                  <RadioGroupItem id={`type-${t.value}`} value={t.value} className="mt-0.5" />
                  <span>
                    <span className="block font-medium">{t.label}</span>
                    <span className="block text-sm text-muted-foreground">{t.description}</span>
                  </span>
                </label>
              ))}
            </RadioGroup>
          )}
        />
        <Field id="name" label="Nome" error={errors.name?.message} required>
          <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
        </Field>
        <Field id="slug" label="Slug" error={errors.slug?.message} hint="Deixe em branco para gerar a partir do nome.">
          <Input id="slug" {...register("slug")} aria-invalid={!!errors.slug} placeholder="gerado automaticamente" />
        </Field>
        <Field id="document" label={type === "AGENCY" ? "CNPJ" : "CPF"} error={errors.document?.message}>
          <Controller
            control={control}
            name="document"
            render={({ field }) => (
              <Input
                id="document"
                inputMode="numeric"
                value={maskDocument(field.value, type)}
                onChange={(e) => field.onChange(maskDocument(e.target.value, type))}
                aria-invalid={!!errors.document}
                placeholder={type === "AGENCY" ? "00.000.000/0000-00" : "000.000.000-00"}
              />
            )}
          />
        </Field>
        <Field id="email" label="E-mail" error={errors.email?.message} required>
          <Input id="email" type="email" {...register("email")} aria-invalid={!!errors.email} />
        </Field>
        <Field id="phone" label="Telefone" error={errors.phone?.message}>
          <Input id="phone" {...register("phone")} aria-invalid={!!errors.phone} />
        </Field>
        <Field id="phone_secondary" label="Telefone secundário" error={errors.phone_secondary?.message}>
          <Input id="phone_secondary" {...register("phone_secondary")} aria-invalid={!!errors.phone_secondary} />
        </Field>
        <Field id="whatsapp" label="WhatsApp" error={errors.whatsapp?.message}>
          <Input id="whatsapp" {...register("whatsapp")} aria-invalid={!!errors.whatsapp} />
        </Field>
        <Field id="website" label="Site" error={errors.website?.message}>
          <Input id="website" type="url" placeholder="https://" {...register("website")} aria-invalid={!!errors.website} />
        </Field>
        <Field id="address" label="Endereço" error={errors.address?.message} className="sm:col-span-2">
          <Input id="address" {...register("address")} aria-invalid={!!errors.address} />
        </Field>
        <Field id="creci" label="CRECI" error={errors.creci?.message}>
          <Input id="creci" {...register("creci")} aria-invalid={!!errors.creci} />
        </Field>
        <Field id="contact_name" label="Nome do contato" error={errors.contact_name?.message}>
          <Input id="contact_name" {...register("contact_name")} aria-invalid={!!errors.contact_name} />
        </Field>
        <Field id="responsible_broker" label="Corretor responsável" error={errors.responsible_broker?.message}>
          <Input id="responsible_broker" {...register("responsible_broker")} aria-invalid={!!errors.responsible_broker} />
        </Field>
        <Field id="coupon" label="Cupom" error={errors.coupon?.message}>
          <Input id="coupon" {...register("coupon")} aria-invalid={!!errors.coupon} />
        </Field>
        <Field id="notes" label="Observações" error={errors.notes?.message} className="sm:col-span-2">
          <Textarea id="notes" rows={3} {...register("notes")} aria-invalid={!!errors.notes} />
        </Field>
      </FormSection>

      <FormSection title="Portal e plano" description="Onde o anunciante aparece e o que pode publicar.">
        <Field id="portal" label="Portal" error={errors.portal?.message} required>
          <Controller
            control={control}
            name="portal"
            render={({ field }) => <SelectLookup id="portal" resource="portals" value={field.value} onChange={(v) => field.onChange(v ?? "")} allowEmpty={false} placeholder="Selecione o portal…" />}
          />
        </Field>
        <Field id="plan" label="Plano" error={errors.plan?.message} required>
          <Controller
            control={control}
            name="plan"
            render={({ field }) => <SelectLookup id="plan" resource="plans" value={field.value} onChange={(v) => field.onChange(v ?? "")} allowEmpty={false} placeholder="Selecione o plano…" />}
          />
        </Field>
        <div className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
          {PORTAL_OPTIONS.map((o) => (
            <Controller
              key={o.name}
              control={control}
              name={o.name}
              render={({ field }) => (
                <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm">
                  <Switch id={o.name} checked={field.value} onCheckedChange={field.onChange} className="mt-0.5" />
                  <span>
                    <span className="block font-medium">{o.label}</span>
                    <span className="block text-muted-foreground">{o.hint}</span>
                  </span>
                </label>
              )}
            />
          ))}
        </div>
        {LIMITS.map((l) => (
          <Field key={l.name} id={l.name} label={l.label} error={errors[l.name]?.message} hint="Em branco = usar o limite do plano.">
            <Input id={l.name} type="number" min={0} step={1} placeholder="usar do plano" {...register(l.name)} aria-invalid={!!errors[l.name]} />
          </Field>
        ))}
        <Field id="accepted_terms_at" label="Aceite dos termos" error={errors.accepted_terms_at?.message}>
          <Input id="accepted_terms_at" type="datetime-local" {...register("accepted_terms_at")} aria-invalid={!!errors.accepted_terms_at} />
        </Field>
      </FormSection>

      <FormSection title="Cidades de atuação" description="Cidades em que o anunciante trabalha.">
        <Controller
          control={control}
          name="cities"
          render={({ field }) => (
            <div className="grid gap-2 sm:col-span-2 sm:grid-cols-3">
              {cities.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma cidade cadastrada.</p>}
              {cities.map((c) => {
                const checked = field.value.includes(c.key);
                return (
                  <label key={c.key} className="flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm has-[[data-state=checked]]:border-primary">
                    <Checkbox checked={checked} onCheckedChange={(ch) => field.onChange(ch ? [...field.value, c.key] : field.value.filter((x) => x !== c.key))} />
                    {c.value}
                  </label>
                );
              })}
            </div>
          )}
        />
      </FormSection>

      <section className="rounded-xl border bg-card">
        <header className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="font-semibold">Integração</h2>
            <p className="text-sm text-muted-foreground">Importação de imóveis por XML ou API (Vista).</p>
          </div>
          <div className="flex items-center gap-3">
            <Controller
              control={control}
              name="has_integration"
              render={({ field }) => (
                <label className="flex items-center gap-2 text-sm">
                  <Switch
                    id="has_integration"
                    checked={field.value}
                    onCheckedChange={(c) => {
                      field.onChange(c);
                      setIntegrationOpen(c);
                    }}
                  />
                  {field.value ? "Com integração" : "Sem integração"}
                </label>
              )}
            />
            {hasIntegration && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setIntegrationOpen((a) => !a)} aria-expanded={integrationOpen} aria-controls="integracao-campos">
                {integrationOpen ? <ChevronUp data-icon="inline-start" /> : <ChevronDown data-icon="inline-start" />}
                {integrationOpen ? "Recolher" : "Expandir"}
              </Button>
            )}
          </div>
        </header>
        {hasIntegration && integrationOpen && (
          <div id="integracao-campos" className="grid gap-4 border-t p-5 sm:grid-cols-2">
            <Field id="integration.integrator" label="Integrador" error={errors.integration?.integrator?.message}>
              <Controller
                control={control}
                name="integration.integrator"
                render={({ field }) => <SelectLookup id="integration.integrator" resource="integrators" value={field.value} onChange={field.onChange} placeholder="Sem integrador" />}
              />
            </Field>
            <Field id="integration.is_active" label="Status da integração">
              <Controller
                control={control}
                name="integration.is_active"
                render={({ field }) => (
                  <label className="flex h-9 items-center gap-3 text-sm">
                    <Switch id="integration.is_active" checked={field.value} onCheckedChange={field.onChange} />
                    {field.value ? "Ativa: importa automaticamente" : "Inativa: importação pausada"}
                  </label>
                )}
              />
            </Field>
            <Field id="integration.xml_url" label="URL do XML" error={errors.integration?.xml_url?.message}>
              <Input id="integration.xml_url" type="url" placeholder="https://" {...register("integration.xml_url")} aria-invalid={!!errors.integration?.xml_url} />
            </Field>
            <Field id="integration.xml_default_url" label="URL padrão do XML" error={errors.integration?.xml_default_url?.message}>
              <Input id="integration.xml_default_url" type="url" placeholder="https://" {...register("integration.xml_default_url")} aria-invalid={!!errors.integration?.xml_default_url} />
            </Field>
            <Field
              id="integration.api_token"
              label="Token da API"
              error={errors.integration?.api_token?.message}
              hint={integ?.has_api_token ? "Token cadastrado. Deixe em branco para manter." : "Em branco = sem token."}
            >
              <div className="flex items-center gap-2">
                <Input id="integration.api_token" type="password" autoComplete="off" {...register("integration.api_token")} aria-invalid={!!errors.integration?.api_token} />
                {integ?.has_api_token && <Badge variant="secondary" className="shrink-0">token cadastrado</Badge>}
              </div>
            </Field>
            <Field
              id="integration.vista_api_url"
              label="Vista: URL da API"
              error={errors.integration?.vista_api_url?.message}
              hint={integ?.has_vista_credentials ? "Credenciais Vista cadastradas. Em branco mantém." : undefined}
            >
              <Input id="integration.vista_api_url" type="url" placeholder="https://" {...register("integration.vista_api_url")} aria-invalid={!!errors.integration?.vista_api_url} />
            </Field>
            <Field id="integration.vista_portal_key" label="Vista: chave do portal" error={errors.integration?.vista_portal_key?.message}>
              <Input id="integration.vista_portal_key" type="password" autoComplete="off" {...register("integration.vista_portal_key")} aria-invalid={!!errors.integration?.vista_portal_key} />
            </Field>
            <Field id="integration.vista_customer_code" label="Vista: código do cliente" error={errors.integration?.vista_customer_code?.message}>
              <Input id="integration.vista_customer_code" type="password" autoComplete="off" {...register("integration.vista_customer_code")} aria-invalid={!!errors.integration?.vista_customer_code} />
            </Field>
            <Field id="integration.vista_customer_key" label="Vista: chave do cliente" error={errors.integration?.vista_customer_key?.message}>
              <Input id="integration.vista_customer_key" type="password" autoComplete="off" {...register("integration.vista_customer_key")} aria-invalid={!!errors.integration?.vista_customer_key} />
            </Field>
            <div className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
              <Controller
                control={control}
                name="integration.save_all_images"
                render={({ field }) => (
                  <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm">
                    <Checkbox checked={field.value} onCheckedChange={(c) => field.onChange(c === true)} />
                    Salvar todas as imagens do XML
                  </label>
                )}
              />
              <Controller
                control={control}
                name="integration.skip_thumbnails"
                render={({ field }) => (
                  <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm">
                    <Checkbox checked={field.value} onCheckedChange={(c) => field.onChange(c === true)} />
                    Não gerar miniaturas
                  </label>
                )}
              />
            </div>
            <p className="text-sm text-muted-foreground sm:col-span-2">
              Última importação: <span className="font-medium text-foreground">{integ?.last_imported_at ? formatDate(integ.last_imported_at, true) : "nunca"}</span>
            </p>
          </div>
        )}
      </section>

      <FormSection title="Logo" description="Imagem exibida no portal e no hotsite.">
        <div className="flex items-start gap-4 sm:col-span-2">
          <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
            {currentLogo ? (
              // eslint-disable-next-line @next/next/no-img-element -- URL da API ou preview local; sem otimização do Next.
              <img src={currentLogo} alt="Logo do anunciante" className="size-full object-contain" />
            ) : (
              <ImageOff className="size-6 text-muted-foreground" aria-hidden />
            )}
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <Field id="logo" label="Arquivo" hint="PNG, JPG ou WEBP. Enviado após salvar os dados.">
              <Input id="logo" type="file" accept="image/*" onChange={(e) => chooseLogo(e.target.files?.[0] ?? null)} />
            </Field>
            {advertiser?.logo_url && !logo && (
              <Controller
                control={control}
                name="remove_logo"
                render={({ field }) => (
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox checked={field.value} onCheckedChange={(c) => field.onChange(c === true)} />
                    Remover logo atual
                  </label>
                )}
              />
            )}
          </div>
        </div>
      </FormSection>

      <FormFooter backHref="/anunciantes" saving={isSubmitting} />
    </form>
  );
}
