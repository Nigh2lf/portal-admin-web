"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { applyErrors, errorMessage } from "@/components/form/helpers";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { NAV } from "@/config/nav";
import { saveResource } from "@/lib/actions/crud";
import { PERMISSION_TYPES, type MenuWithPermissions, type ProfileDetail } from "./types";

const schema = z.object({
  name: z.string().trim().min(2, "Informe o nome do perfil."),
  is_active: z.boolean(),
  permissions: z.array(z.string()),
});
type Values = z.infer<typeof schema>;

const LABELS = new Map(NAV.flatMap((g) => g.items).map((it) => [it.viewName, `${it.label}`]));
LABELS.set("user", "Usuários");
LABELS.set("profile", "Perfis de acesso");
LABELS.set("public_asset", "Imagens públicas");

export function ProfileForm({ profile, menus }: { profile: ProfileDetail | null; menus: MenuWithPermissions[] }) {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: profile?.name ?? "", is_active: profile?.is_active ?? true, permissions: profile?.permissions ?? [] },
  });
  const { register, control, handleSubmit, setError, setValue, formState: { errors, isSubmitting } } = form;
  const selected = useWatch({ control, name: "permissions" });
  const set = useMemo(() => new Set(selected), [selected]);

  const toggle = (ids: string[], check: boolean) => {
    const next = new Set(set);
    for (const id of ids) {
      if (check) next.add(id);
      else next.delete(id);
    }
    setValue("permissions", [...next], { shouldDirty: true });
  };

  const sortedMenus = [...menus].sort((a, b) => (LABELS.get(a.view ?? "") ?? a.name).localeCompare(LABELS.get(b.view ?? "") ?? b.name, "pt-BR"));
  const allIds = menus.flatMap((m) => m.permissions.filter((p) => p.type !== "OPTIONS").map((p) => p.id));

  const onSubmit = handleSubmit(async (v) => {
    const r = await saveResource<ProfileDetail>("profiles", profile?.id ?? null, v, ["/perfis"]);
    if (r.ok) {
      toast.success(r.message);
      router.push("/perfis");
      router.refresh();
    } else {
      applyErrors(setError, r);
      toast.error(errorMessage(r));
    }
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-4xl flex-col gap-6">
      <FormSection title="Perfil">
        <Field id="name" label="Nome" error={errors.name?.message} required>
          <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
        </Field>
        <Field id="is_active" label="Status">
          <Controller control={control} name="is_active" render={({ field }) => (
            <label className="flex h-9 items-center gap-3 text-sm">
              <Switch id="is_active" checked={field.value} onCheckedChange={field.onChange} />
              {field.value ? "Ativo" : "Inativo"}
            </label>
          )} />
        </Field>
      </FormSection>

      <section className="rounded-xl border bg-card">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b p-5">
          <div>
            <h2 className="font-semibold">Permissões por tela</h2>
            <p className="text-sm text-muted-foreground">{set.size} de {allIds.length} permissões marcadas.</p>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => toggle(allIds, true)}>Marcar tudo</Button>
            <Button type="button" variant="outline" size="sm" onClick={() => toggle(allIds, false)}>Limpar</Button>
          </div>
        </header>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tela</TableHead>
              {PERMISSION_TYPES.map((t) => {
                const ids = menus.flatMap((m) => m.permissions.filter((p) => p.type === t.type).map((p) => p.id));
                const allChecked = ids.length > 0 && ids.every((id) => set.has(id));
                return (
                  <TableHead key={t.type} className="w-24 text-center">
                    <label className="inline-flex cursor-pointer flex-col items-center gap-1 text-xs">
                      {t.label}
                      <Checkbox checked={allChecked} onCheckedChange={(c) => toggle(ids, c === true)} aria-label={`${t.label} em todas as telas`} />
                    </label>
                  </TableHead>
                );
              })}
              <TableHead className="w-20 text-center text-xs">Tudo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedMenus.map((m) => {
              const rowIds = m.permissions.filter((p) => p.type !== "OPTIONS").map((p) => p.id);
              const fullRow = rowIds.length > 0 && rowIds.every((id) => set.has(id));
              return (
                <TableRow key={m.id}>
                  <TableCell>
                    <span className="font-medium">{LABELS.get(m.view ?? "") ?? m.name}</span>
                    <span className="ml-2 font-mono text-xs text-muted-foreground">{m.view}</span>
                  </TableCell>
                  {PERMISSION_TYPES.map((t) => {
                    const p = m.permissions.find((x) => x.type === t.type);
                    return (
                      <TableCell key={t.type} className="text-center">
                        {p ? <Checkbox checked={set.has(p.id)} onCheckedChange={(c) => toggle([p.id], c === true)} aria-label={`${t.label} ${m.name}`} /> : <span className="text-muted-foreground">—</span>}
                      </TableCell>
                    );
                  })}
                  <TableCell className="text-center">
                    <Checkbox checked={fullRow} onCheckedChange={(c) => toggle(rowIds, c === true)} aria-label={`Tudo em ${m.name}`} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </section>

      <FormFooter backHref="/perfis" saving={isSubmitting} />
    </form>
  );
}
