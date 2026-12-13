"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { applyErrors, errorMessage } from "@/components/form/helpers";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { saveResource } from "@/lib/actions/crud";
import type { BlockedSenderDetail } from "./types";

const schema = z
  .object({
    email: z.string().trim().toLowerCase().email("E-mail inválido.").or(z.literal("")),
    ip_address: z.string().trim(),
    reason: z.string().trim().max(200, "Máximo de 200 caracteres."),
    is_active: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (!v.email && !v.ip_address) {
      ctx.addIssue({ code: "custom", path: ["email"], message: "Informe ao menos o e-mail ou o IP a bloquear." });
    }
  });
type Values = z.infer<typeof schema>;

export function BlockedSenderForm({ blockedSender }: { blockedSender: BlockedSenderDetail | null }) {
  const router = useRouter();
  const { register, control, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: blockedSender?.email ?? "",
      ip_address: blockedSender?.ip_address ?? "",
      reason: blockedSender?.reason ?? "",
      is_active: blockedSender?.is_active ?? true,
    },
  });

  const onSubmit = handleSubmit(async (v) => {
    // A API aceita `email` vazio (string) mas o IP precisa ir como `null` quando não informado.
    const body = { ...v, ip_address: v.ip_address || null };
    const r = await saveResource<BlockedSenderDetail>("blocked-senders", blockedSender?.id ?? null, body, ["/bloqueios"]);
    if (r.ok) {
      toast.success(r.message);
      router.push("/bloqueios");
      router.refresh();
    } else {
      applyErrors(setError, r);
      toast.error(errorMessage(r));
    }
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-6">
      <FormSection title="Remetente bloqueado" description="Informe o e-mail, o IP ou ambos. Formulários públicos vindos deste remetente são recusados.">
        <Field id="email" label="E-mail" error={errors.email?.message} hint="Opcional se o IP for informado.">
          <Input id="email" type="email" placeholder="spam@exemplo.com" {...register("email")} aria-invalid={!!errors.email} />
        </Field>
        <Field id="ip_address" label="Endereço IP" error={errors.ip_address?.message} hint="IPv4 ou IPv6. Opcional se o e-mail for informado.">
          <Input id="ip_address" placeholder="203.0.113.10" {...register("ip_address")} aria-invalid={!!errors.ip_address} />
        </Field>
        <Field id="reason" label="Motivo" error={errors.reason?.message} className="sm:col-span-2">
          <Input id="reason" placeholder="Ex.: envio repetido de spam" {...register("reason")} aria-invalid={!!errors.reason} />
        </Field>
        <Field id="is_active" label="Status" className="sm:col-span-2">
          <Controller
            control={control}
            name="is_active"
            render={({ field }) => (
              <label className="flex items-center gap-3 text-sm">
                <Switch id="is_active" checked={field.value} onCheckedChange={field.onChange} />
                {field.value ? "Ativo: o bloqueio está em vigor" : "Inativo: o remetente volta a ser aceito"}
              </label>
            )}
          />
        </Field>
      </FormSection>
      <FormFooter backHref="/bloqueios" saving={isSubmitting} />
    </form>
  );
}
