"use client";

import { useState, useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Field } from "@/components/form/field";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { clearCache } from "./actions";
import type { CacheScope } from "./types";

const ALL_PORTALS = "__todos__";

interface Props {
  portals: Array<{ slug: string; name: string }>;
  scopes: CacheScope[];
}

export function ClearCache({ portals, scopes }: Props) {
  const [portal, setPortal] = useState(ALL_PORTALS);
  const [checked, setChecked] = useState<string[]>([]);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string>();
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();

  const byProperty = code.trim().length > 0;
  const everything = portal === ALL_PORTALS && checked.length === 0 && !byProperty;
  const portalName = portals.find((p) => p.slug === portal)?.name;

  const summary = byProperty
    ? `o imóvel de código ${code.trim()}${portalName ? ` em ${portalName}` : ""}`
    : `${checked.length ? scopes.filter((e) => checked.includes(e.value)).map((e) => e.label.split(" (")[0]).join(", ") : "todo o cache"} ${portalName ? `de ${portalName}` : "de todos os portais"}`;

  const toggle = (value: string, enabled: boolean) =>
    setChecked((current) => (enabled ? [...current, value] : current.filter((v) => v !== value)));

  const run = () =>
    start(async () => {
      setCodeError(undefined);
      const r = await clearCache({ portal: portal === ALL_PORTALS ? "" : portal, scopes: byProperty ? [] : checked, property_code: code.trim() });
      setConfirm(false);
      if (!r.ok) {
        setCodeError(r.errors?.property_code?.[0]);
        toast.error(r.message ?? "Não foi possível limpar o cache.");
        return;
      }
      const site = r.data?.site;
      if (site && !site.ok) toast.warning(`Cache da API limpo, mas o site não confirmou: ${site.error || `HTTP ${site.status}`}.`);
      else toast.success(`Limpamos ${summary}.`);
      setCode("");
    });

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (everything) setConfirm(true);
        else run();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="cache-portal" label="Portal">
          <Select value={portal} onValueChange={setPortal}>
            <SelectTrigger id="cache-portal" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_PORTALS}>Todos os portais</SelectItem>
              {portals.map((p) => (
                <SelectItem key={p.slug} value={p.slug}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field id="cache-codigo" label="Código do imóvel" error={codeError} hint="Opcional. Limpa só o detalhe desse imóvel.">
          <Input id="cache-codigo" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Ex.: 1326" maxLength={45} aria-invalid={!!codeError} />
        </Field>
      </div>

      <fieldset className="flex flex-col gap-2" disabled={byProperty}>
        <legend className="mb-1 text-sm font-medium">O que limpar</legend>
        <p className="text-xs text-muted-foreground">
          {byProperty ? "Desativado ao informar o código do imóvel." : "Nenhum marcado limpa tudo do portal escolhido."}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {scopes.map((e) => (
            <label key={e.value} className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60">
              <Checkbox checked={checked.includes(e.value)} onCheckedChange={(v) => toggle(e.value, v === true)} disabled={byProperty} className="mt-0.5" />
              <span>{e.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          <RefreshCw data-icon="inline-start" className={pending ? "animate-spin" : undefined} />
          {pending ? "Limpando…" : "Limpar cache"}
        </Button>
        <p className="text-sm text-muted-foreground">Vai limpar {summary}.</p>
      </div>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Limpar todo o cache?</AlertDialogTitle>
            <AlertDialogDescription>
              Todos os portais voltam a buscar os dados no banco. As primeiras visitas ficam mais lentas até o cache se refazer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={run} disabled={pending}>
              {pending ? "Limpando…" : "Limpar tudo"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  );
}
