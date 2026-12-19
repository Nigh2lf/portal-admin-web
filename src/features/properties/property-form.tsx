"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Images, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { applyErrors, errorMessage } from "@/components/form/helpers";
import { SelectLookup } from "@/components/form/select-lookup";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { saveResource } from "@/lib/actions/crud";
import type { LookupOption } from "@/lib/api/types";
import { areaToDecimal, brlToDecimal, decimalToArea, decimalToBRL, maskBRL } from "./currency";
import { propertySchema, type PropertyForm as Values } from "./schemas";
import { FEE_PERIODS, PROPERTY_STATUS, AD_TYPES, type PropertyDetail } from "./types";

interface Props {
  property: PropertyDetail | null;
  propertyFeatures: LookupOption[];
  condoFeatures: LookupOption[];
}

type IntegerField = "bedrooms" | "suites" | "bathrooms" | "parking_spaces";
const INTEGERS: Array<{ name: IntegerField; label: string }> = [
  { name: "bedrooms", label: "Quartos" },
  { name: "suites", label: "Suítes" },
  { name: "bathrooms", label: "Banheiros" },
  { name: "parking_spaces", label: "Vagas" },
];

type PriceField = "sale_price" | "rent_price" | "seasonal_rent_price";
const PRICES: Array<{ name: PriceField; label: string }> = [
  { name: "sale_price", label: "Venda" },
  { name: "rent_price", label: "Aluguel (mensal)" },
  { name: "seasonal_rent_price", label: "Temporada" },
];

const DESCRIPTION_MAX = 5000;

export function PropertyForm({ property, propertyFeatures, condoFeatures }: Props) {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      advertiser: property?.advertiser ?? "",
      reference_code: property?.reference_code ?? "",
      status: property?.status ?? "PUBLISHED",
      is_active: property?.is_active ?? true,
      ad_type: property?.ad_type ?? "NORMAL",
      property_type: property?.property_type ?? "",
      city: property?.city ?? "",
      neighborhood: property?.neighborhood ?? null,
      custom_neighborhood_name: property?.custom_neighborhood_name ?? "",
      is_in_condominium: property?.is_in_condominium ?? false,
      bedrooms: String(property?.bedrooms ?? 0),
      suites: String(property?.suites ?? 0),
      bathrooms: String(property?.bathrooms ?? 0),
      parking_spaces: String(property?.parking_spaces ?? 0),
      built_area: decimalToArea(property?.built_area),
      total_area: decimalToArea(property?.total_area),
      sale_price: decimalToBRL(property?.sale_price),
      rent_price: decimalToBRL(property?.rent_price),
      seasonal_rent_price: decimalToBRL(property?.seasonal_rent_price),
      fees: (property?.fees ?? []).map((f) => ({ description: f.description, amount: decimalToBRL(f.amount), period: f.period, notes: f.notes ?? "" })),
      description: property?.description ?? "",
      features: property?.features ?? [],
      regenerate_title: false,
    },
  });
  const { register, control, handleSubmit, setError, setValue, formState: { errors, isSubmitting } } = form;
  const { fields: fees, append, remove } = useFieldArray({ control, name: "fees" });
  const city = useWatch({ control, name: "city" });
  const inCondo = useWatch({ control, name: "is_in_condominium" });
  const description = useWatch({ control, name: "description" });

  const onSubmit = handleSubmit(async (v) => {
    const condoIds = new Set(condoFeatures.map((c) => c.key));
    const body: Record<string, unknown> = {
      advertiser: v.advertiser,
      reference_code: v.reference_code,
      status: v.status,
      is_active: v.is_active,
      ad_type: v.ad_type,
      property_type: v.property_type,
      city: v.city,
      neighborhood: v.neighborhood || null,
      custom_neighborhood_name: v.neighborhood ? "" : v.custom_neighborhood_name,
      is_in_condominium: v.is_in_condominium,
      bedrooms: Number(v.bedrooms || 0),
      suites: Number(v.suites || 0),
      bathrooms: Number(v.bathrooms || 0),
      parking_spaces: Number(v.parking_spaces || 0),
      built_area: areaToDecimal(v.built_area),
      total_area: areaToDecimal(v.total_area),
      description: v.description,
      sale_price: brlToDecimal(v.sale_price),
      rent_price: brlToDecimal(v.rent_price),
      seasonal_rent_price: brlToDecimal(v.seasonal_rent_price),
      fees: v.fees.map((f) => ({ description: f.description, amount: brlToDecimal(f.amount), period: f.period, notes: f.notes })),
      features: v.is_in_condominium ? v.features : v.features.filter((id) => !condoIds.has(id)),
    };
    if (property && v.regenerate_title) {
      body.title = "";
      body.slug = "";
    }
    const r = await saveResource<PropertyDetail>("properties", property?.id ?? null, body, ["/imoveis"]);
    if (r.ok) {
      toast.success(r.message);
      router.push("/imoveis");
      router.refresh();
    } else {
      applyErrors(setError, r);
      toast.error(errorMessage(r));
    }
  });

  /** Nomes que vieram do XML e não existem no catálogo: aparecem no anúncio, mas não são editáveis aqui. */
  const feedOnlyFeatures = (names: string[] | undefined) =>
    names?.length ? (
      <p className="mt-3 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">Vindas do XML, fora do catálogo:</span> {names.join(", ")}
      </p>
    ) : null;

  const featuresGrid = (options: LookupOption[], disabled = false) => (
    <Controller
      control={control}
      name="features"
      render={({ field }) => (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {options.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma característica cadastrada.</p>}
          {options.map((c) => {
            const checked = field.value.includes(c.key);
            return (
              <label key={c.key} className="flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm has-[[data-state=checked]]:border-primary has-disabled:cursor-not-allowed has-disabled:opacity-50">
                <Checkbox
                  checked={checked}
                  disabled={disabled}
                  onCheckedChange={(ch) => field.onChange(ch ? [...field.value, c.key] : field.value.filter((x) => x !== c.key))}
                />
                {c.value}
              </label>
            );
          })}
        </div>
      )}
    />
  );

  return (
    <form onSubmit={onSubmit} className="flex max-w-4xl flex-col gap-6">
      <FormSection title="Identificação" description={property ? "Título e slug são gerados pelo sistema a partir do tipo, objetivo e localização." : "Título e slug serão gerados automaticamente ao salvar."}>
        <Field id="advertiser" label="Anunciante" error={errors.advertiser?.message} required>
          <Controller
            control={control}
            name="advertiser"
            render={({ field }) => <SelectLookup id="advertiser" resource="advertisers" value={field.value} onChange={(v) => field.onChange(v ?? "")} allowEmpty={false} placeholder="Selecione o anunciante…" />}
          />
        </Field>
        <Field id="reference_code" label="Código de referência" error={errors.reference_code?.message} required hint="Único por anunciante.">
          <Input id="reference_code" {...register("reference_code")} aria-invalid={!!errors.reference_code} />
        </Field>
        {property && (
          <>
            <Field id="title" label="Título (gerado)">
              <Input id="title" value={property.title} readOnly disabled />
            </Field>
            <Field id="slug" label="Slug (gerado)">
              <Input id="slug" value={property.slug} readOnly disabled className="font-mono text-xs" />
            </Field>
            <Controller
              control={control}
              name="regenerate_title"
              render={({ field }) => (
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm sm:col-span-2">
                  <Checkbox checked={field.value} onCheckedChange={(c) => field.onChange(c === true)} />
                  <span>
                    Regenerar título e slug ao salvar
                    <span className="block text-xs text-muted-foreground">Use após mudar tipo, bairro, cidade ou os valores. O endereço público do imóvel muda.</span>
                  </span>
                </label>
              )}
            />
          </>
        )}
        <Field id="status" label="Status" error={errors.status?.message}>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="status" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PROPERTY_STATUS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Controller
            control={control}
            name="is_active"
            render={({ field }) => (
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm">
                <Switch id="is_active" checked={field.value} onCheckedChange={field.onChange} />
                {field.value ? "Ativo" : "Inativo"}
              </label>
            )}
          />
          <Field id="ad_type" label="Tipo do anúncio" error={errors.ad_type?.message}>
            <Controller
              control={control}
              name="ad_type"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="ad_type" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AD_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Localização">
        <Field id="property_type" label="Tipo de imóvel" error={errors.property_type?.message} required>
          <Controller
            control={control}
            name="property_type"
            render={({ field }) => <SelectLookup id="property_type" resource="property-types" value={field.value} onChange={(v) => field.onChange(v ?? "")} allowEmpty={false} placeholder="Selecione o tipo…" />}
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
                value={field.value}
                onChange={(v) => {
                  field.onChange(v ?? "");
                  setValue("neighborhood", null, { shouldDirty: true });
                }}
                allowEmpty={false}
                placeholder="Selecione a cidade…"
              />
            )}
          />
        </Field>
        <Field id="neighborhood" label="Bairro" error={errors.neighborhood?.message} hint={city ? undefined : "Selecione a cidade primeiro."}>
          <Controller
            control={control}
            name="neighborhood"
            render={({ field }) => <SelectLookup id="neighborhood" resource="neighborhoods" params={{ city: city || undefined }} value={field.value} onChange={field.onChange} disabled={!city} placeholder="Selecione o bairro…" />}
          />
        </Field>
        <Field id="custom_neighborhood_name" label="Outro bairro" error={errors.custom_neighborhood_name?.message} hint="Use quando o bairro não existe no cadastro. Ignorado se um bairro foi selecionado.">
          <Input id="custom_neighborhood_name" {...register("custom_neighborhood_name")} aria-invalid={!!errors.custom_neighborhood_name} />
        </Field>
        <Controller
          control={control}
          name="is_in_condominium"
          render={({ field }) => (
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm sm:col-span-2">
              <Switch id="is_in_condominium" checked={field.value} onCheckedChange={field.onChange} />
              Fica em condomínio
            </label>
          )}
        />
      </FormSection>

      <FormSection title="Características">
        <div className="grid grid-cols-2 gap-4 sm:col-span-2 sm:grid-cols-4">
          {INTEGERS.map((c) => (
            <Field key={c.name} id={c.name} label={c.label} error={errors[c.name]?.message}>
              <Input id={c.name} type="number" min={0} step={1} {...register(c.name)} aria-invalid={!!errors[c.name]} />
            </Field>
          ))}
        </div>
        <Field id="built_area" label="Área construída (m²)" error={errors.built_area?.message}>
          <Input id="built_area" inputMode="decimal" placeholder="ex.: 120,50" {...register("built_area")} aria-invalid={!!errors.built_area} />
        </Field>
        <Field id="total_area" label="Área total (m²)" error={errors.total_area?.message}>
          <Input id="total_area" inputMode="decimal" placeholder="ex.: 360" {...register("total_area")} aria-invalid={!!errors.total_area} />
        </Field>
      </FormSection>

      <FormSection title="Valores" description="Informe ao menos um valor. O objetivo do anúncio (venda, aluguel ou temporada) é derivado dos valores preenchidos.">
        {PRICES.map((p) => (
          <Field key={p.name} id={p.name} label={p.label} error={errors[p.name]?.message}>
            <Controller
              control={control}
              name={p.name}
              render={({ field }) => (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">R$</span>
                  <Input id={p.name} inputMode="numeric" placeholder="0,00" value={field.value} onChange={(e) => field.onChange(maskBRL(e.target.value))} aria-invalid={!!errors[p.name]} />
                </div>
              )}
            />
          </Field>
        ))}
      </FormSection>

      <section className="rounded-xl border bg-card p-5">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold">Taxas</h2>
            <p className="text-sm text-muted-foreground">IPTU, condomínio e outras cobranças recorrentes ou únicas.</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => append({ description: "", amount: "", period: "MONTHLY", notes: "" })}>
            <Plus data-icon="inline-start" /> Adicionar taxa
          </Button>
        </header>
        {fees.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma taxa cadastrada.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {fees.map((t, i) => (
              <div key={t.id} className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[1fr_10rem_9rem_1fr_auto] sm:items-start">
                <Field id={`fees.${i}.description`} label="Descrição" error={errors.fees?.[i]?.description?.message} required>
                  <Input id={`fees.${i}.description`} placeholder="ex.: IPTU" {...register(`fees.${i}.description`)} aria-invalid={!!errors.fees?.[i]?.description} />
                </Field>
                <Field id={`fees.${i}.amount`} label="Valor (R$)" error={errors.fees?.[i]?.amount?.message} required>
                  <Controller
                    control={control}
                    name={`fees.${i}.amount`}
                    render={({ field }) => <Input id={`fees.${i}.amount`} inputMode="numeric" placeholder="0,00" value={field.value} onChange={(e) => field.onChange(maskBRL(e.target.value))} aria-invalid={!!errors.fees?.[i]?.amount} />}
                  />
                </Field>
                <Field id={`fees.${i}.period`} label="Período">
                  <Controller
                    control={control}
                    name={`fees.${i}.period`}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger id={`fees.${i}.period`} className="w-full"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {FEE_PERIODS.map((p) => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
                <Field id={`fees.${i}.notes`} label="Observações" error={errors.fees?.[i]?.notes?.message}>
                  <Input id={`fees.${i}.notes`} {...register(`fees.${i}.notes`)} aria-invalid={!!errors.fees?.[i]?.notes} />
                </Field>
                <Button type="button" variant="ghost" size="icon-sm" className="sm:mt-6" onClick={() => remove(i)} aria-label={`Remover taxa ${i + 1}`}>
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border bg-card p-5">
        <header className="mb-4">
          <h2 className="font-semibold">Descrição</h2>
          <p className="text-sm text-muted-foreground">Texto exibido na página do imóvel.</p>
        </header>
        <Field id="description" label="Descrição" error={errors.description?.message}>
          <Textarea id="description" rows={8} maxLength={DESCRIPTION_MAX} {...register("description")} aria-invalid={!!errors.description} />
          <p className="text-right text-xs text-muted-foreground" aria-live="polite">
            {(description ?? "").length.toLocaleString("pt-BR")} / {DESCRIPTION_MAX.toLocaleString("pt-BR")}
          </p>
        </Field>
      </section>

      <section className="rounded-xl border bg-card p-5">
        <header className="mb-4">
          <h2 className="font-semibold">Infraestrutura</h2>
          <p className="text-sm text-muted-foreground">Características do imóvel e do condomínio.</p>
        </header>
        <div className="flex flex-col gap-5">
          <div>
            <h3 className="mb-2 text-sm font-medium">Imóvel</h3>
            {featuresGrid(propertyFeatures)}
            {feedOnlyFeatures(property?.extra_features)}
          </div>
          <div>
            <h3 className="mb-2 text-sm font-medium">
              Condomínio
              {!inCondo && <span className="ml-2 text-xs font-normal text-muted-foreground">(marque &quot;Fica em condomínio&quot; para habilitar)</span>}
            </h3>
            {featuresGrid(condoFeatures, !inCondo)}
            {feedOnlyFeatures(property?.extra_condominium_features)}
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
        <div>
          {property && (
            <Button asChild variant="outline" type="button">
              <Link href={`/imoveis/${property.id}/fotos`}><Images data-icon="inline-start" /> Fotos ({property.photos.length})</Link>
            </Button>
          )}
        </div>
        <div className="flex-1">
          <FormFooter backHref="/imoveis" saving={isSubmitting} />
        </div>
      </div>
    </form>
  );
}
