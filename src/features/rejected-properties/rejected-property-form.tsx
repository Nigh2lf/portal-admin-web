"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { applyErrors, errorMessage } from "@/components/form/helpers";
import { SelectLookup } from "@/components/form/select-lookup";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveResource } from "@/lib/actions/crud";
import { rejectedPropertySchema, type RejectedPropertyForm as Values } from "./schemas";
import type { RejectedPropertyDetail } from "./types";

export function RejectedPropertyForm({ record }: { record: RejectedPropertyDetail | null }) {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(rejectedPropertySchema),
    defaultValues: {
      advertiser: record?.advertiser ?? "",
      property_reference_code: record?.property_reference_code ?? "",
      reason: record?.reason ?? "",
    },
  });
  const { register, control, handleSubmit, setError, formState: { errors, isSubmitting } } = form;

  const onSubmit = handleSubmit(async (v) => {
    const r = await saveResource<RejectedPropertyDetail>("rejected-properties", record?.id ?? null, v, ["/imoveis-rejeitados"]);
    if (r.ok) {
      toast.success(r.message);
      router.push("/imoveis-rejeitados");
      router.refresh();
    } else {
      applyErrors(setError, r);
      toast.error(errorMessage(r));
    }
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-6">
      <FormSection title="Imóvel rejeitado" description="A importação XML pula esta referência enquanto o registro existir.">
        <Field id="advertiser" label="Anunciante" error={errors.advertiser?.message} required>
          <Controller
            control={control}
            name="advertiser"
            render={({ field }) => <SelectLookup id="advertiser" resource="advertisers" value={field.value} onChange={(v) => field.onChange(v ?? "")} allowEmpty={false} placeholder="Selecione o anunciante…" />}
          />
        </Field>
        <Field id="property_reference_code" label="Código de referência" error={errors.property_reference_code?.message} required hint="Código do imóvel no XML do anunciante.">
          <Input id="property_reference_code" {...register("property_reference_code")} aria-invalid={!!errors.property_reference_code} />
        </Field>
        <Field id="reason" label="Motivo" error={errors.reason?.message} className="sm:col-span-2">
          <Textarea id="reason" rows={3} maxLength={200} {...register("reason")} aria-invalid={!!errors.reason} />
        </Field>
      </FormSection>
      <FormFooter backHref="/imoveis-rejeitados" saving={isSubmitting} />
    </form>
  );
}
