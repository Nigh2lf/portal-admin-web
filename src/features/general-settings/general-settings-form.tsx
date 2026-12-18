"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { Field, FormSection } from "@/components/form/field";
import { applyErrors, errorMessage } from "@/components/form/helpers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { callApi } from "@/lib/actions/crud";
import type { GeneralSettings } from "./types";

const schema = z
  .object({
    xml_import_notify_enabled: z.boolean(),
    xml_import_notify_email: z.string().trim().toLowerCase().email("E-mail inválido.").or(z.literal("")),
  })
  .superRefine((v, ctx) => {
    if (v.xml_import_notify_enabled && !v.xml_import_notify_email) {
      ctx.addIssue({ code: "custom", path: ["xml_import_notify_email"], message: "Informe o e-mail para ligar os avisos da importação." });
    }
  });
type Values = z.infer<typeof schema>;

export function GeneralSettingsForm({ settings, readOnly }: { settings: GeneralSettings; readOnly: boolean }) {
  const router = useRouter();
  const { register, control, handleSubmit, setError, reset, formState: { errors, isSubmitting, isDirty } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      xml_import_notify_enabled: settings.xml_import_notify_enabled,
      xml_import_notify_email: settings.xml_import_notify_email,
    },
  });

  const onSubmit = handleSubmit(async (v) => {
    const r = await callApi<GeneralSettings>("/general-settings/update/", "PATCH", v, ["/configuracoes"]);
    if (r.ok) {
      toast.success("Configurações salvas.");
      reset(v);
      router.refresh();
    } else {
      applyErrors(setError, r);
      toast.error(errorMessage(r));
    }
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-6">
      <FormSection
        title="Importação XML"
        description="E-mail quando um lote de importação começa e outro quando termina, com o resumo de cada anunciante. Vale para o cron, o comando e o “Importar agora” do painel."
      >
        <Field id="xml_import_notify_enabled" label="Avisos por e-mail" className="sm:col-span-2">
          <Controller
            control={control}
            name="xml_import_notify_enabled"
            render={({ field }) => (
              <label className="flex items-center gap-3 text-sm">
                <Switch id="xml_import_notify_enabled" checked={field.value} onCheckedChange={field.onChange} disabled={readOnly} />
                {field.value ? "Ligado: envia os e-mails de início e de fim da importação" : "Desligado: nenhum e-mail é enviado"}
              </label>
            )}
          />
        </Field>
        <Field
          id="xml_import_notify_email"
          label="E-mail de destino"
          error={errors.xml_import_notify_email?.message}
          hint="Obrigatório com os avisos ligados."
          className="sm:col-span-2"
        >
          <Input
            id="xml_import_notify_email"
            type="email"
            placeholder="equipe@exemplo.com.br"
            disabled={readOnly}
            {...register("xml_import_notify_email")}
            aria-invalid={!!errors.xml_import_notify_email}
          />
        </Field>
      </FormSection>
      {!readOnly && (
        <div className="flex items-center justify-end gap-2 border-t pt-4">
          <Button type="submit" disabled={isSubmitting || !isDirty}>
            {isSubmitting ? "Salvando…" : "Salvar"}
          </Button>
        </div>
      )}
    </form>
  );
}
