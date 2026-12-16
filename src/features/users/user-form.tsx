"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { applyErrors, errorMessage } from "@/components/form/helpers";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import type { LookupOption } from "@/lib/api/types";
import { saveUser } from "./actions";
import { userSchema, type UserForm as Values } from "./schemas";
import { ROLES, type UserDetail } from "./types";

export function UserForm({ user, profiles }: { user: UserDetail | null; profiles: LookupOption[] }) {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      role: user?.role ?? "USER",
      is_active: user?.is_active ?? true,
      profiles: user?.profiles ?? [],
      password: "",
      password_confirm: "",
    },
  });
  const { register, handleSubmit, control, setError, formState: { errors, isSubmitting } } = form;
  const role = useWatch({ control, name: "role" });

  const onSubmit = handleSubmit(async (v) => {
    const r = await saveUser(user?.id ?? null, v);
    if (r.ok) {
      toast.success(r.message);
      router.push("/usuarios");
      router.refresh();
    } else {
      applyErrors(setError, r);
      toast.error(errorMessage(r));
    }
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-6">
      <FormSection title="Dados do usuário">
        <Field id="name" label="Nome" error={errors.name?.message} required>
          <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
        </Field>
        <Field id="email" label="E-mail" error={errors.email?.message} required>
          <Input id="email" type="email" {...register("email")} aria-invalid={!!errors.email} />
        </Field>
        <Field id="is_active" label="Status" className="sm:col-span-2">
          <Controller
            control={control}
            name="is_active"
            render={({ field }) => (
              <label className="flex items-center gap-3 text-sm">
                <Switch id="is_active" checked={field.value} onCheckedChange={field.onChange} />
                {field.value ? "Ativo: pode entrar no sistema" : "Inativo: login bloqueado"}
              </label>
            )}
          />
        </Field>
      </FormSection>

      <FormSection title="Papel" description="Define o nível de acesso ao painel.">
        <Controller
          control={control}
          name="role"
          render={({ field }) => (
            <RadioGroup value={field.value} onValueChange={field.onChange} className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
              {ROLES.map((p) => (
                <label key={p.value} htmlFor={`role-${p.value}`} className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent">
                  <RadioGroupItem id={`role-${p.value}`} value={p.value} className="mt-0.5" />
                  <span>
                    <span className="block font-medium">{p.label}</span>
                    <span className="block text-sm text-muted-foreground">{p.description}</span>
                  </span>
                </label>
              ))}
            </RadioGroup>
          )}
        />
      </FormSection>

      {role === "ADMIN" ? (
        <FormSection title="Perfis de acesso" description="Os perfis definem quais telas e operações o usuário enxerga.">
          <div className="flex items-start gap-3 rounded-lg border bg-accent/50 p-3 text-sm sm:col-span-2">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <span>Administrador tem acesso completo a todas as telas do painel, inclusive as que forem criadas depois. Não é preciso escolher telas.</span>
          </div>
        </FormSection>
      ) : (
        <FormSection title="Perfis de acesso" description="Os perfis definem quais telas e operações o usuário enxerga.">
          <Controller
            control={control}
            name="profiles"
            render={({ field }) => (
              <div className="grid gap-2 sm:col-span-2 sm:grid-cols-2">
                {profiles.length === 0 && <p className="text-sm text-muted-foreground">Nenhum perfil cadastrado.</p>}
                {profiles.map((p) => {
                  const checked = field.value.includes(p.key);
                  return (
                    <label key={p.key} className="flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm has-[[data-state=checked]]:border-primary">
                      <Checkbox checked={checked} onCheckedChange={(c) => field.onChange(c ? [...field.value, p.key] : field.value.filter((x) => x !== p.key))} />
                      {p.value}
                    </label>
                  );
                })}
              </div>
            )}
          />
        </FormSection>
      )}

      <FormSection title={user ? "Redefinir senha" : "Senha"} description={user ? "Deixe em branco para manter a senha atual." : "Mínimo de 8 caracteres."}>
        <Field id="password" label="Senha" error={errors.password?.message} required={!user}>
          <Input id="password" type="password" autoComplete="new-password" {...register("password")} aria-invalid={!!errors.password} />
        </Field>
        <Field id="password_confirm" label="Confirmar senha" error={errors.password_confirm?.message} required={!user}>
          <Input id="password_confirm" type="password" autoComplete="new-password" {...register("password_confirm")} aria-invalid={!!errors.password_confirm} />
        </Field>
      </FormSection>

      <FormFooter backHref="/usuarios" saving={isSubmitting} />
    </form>
  );
}
