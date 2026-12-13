"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Field } from "@/components/form/field";
import { applyErrors, errorMessage } from "@/components/form/helpers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { changeMyPassword } from "./actions";
import { passwordSchema, type PasswordForm as Values } from "./schemas";

export function PasswordForm() {
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { old_password: "", password: "", password_confirm: "" },
  });
  const onSubmit = handleSubmit(async (v) => {
    const r = await changeMyPassword(v);
    if (r.ok) {
      toast.success(r.message);
      reset();
    } else {
      applyErrors(setError, r);
      toast.error(errorMessage(r));
    }
  });
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field id="old_password" label="Senha atual" error={errors.old_password?.message} required>
        <Input id="old_password" type="password" autoComplete="current-password" {...register("old_password")} />
      </Field>
      <Field id="password" label="Nova senha" error={errors.password?.message} required>
        <Input id="password" type="password" autoComplete="new-password" {...register("password")} />
      </Field>
      <Field id="password_confirm" label="Confirmar nova senha" error={errors.password_confirm?.message} required>
        <Input id="password_confirm" type="password" autoComplete="new-password" {...register("password_confirm")} />
      </Field>
      <Button type="submit" disabled={isSubmitting} className="self-end">{isSubmitting ? "Salvando…" : "Alterar senha"}</Button>
    </form>
  );
}
