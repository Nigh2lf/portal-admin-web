"use client";

import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";
import { Field } from "@/components/form/field";
import { Switch } from "@/components/ui/switch";

interface Props<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  /** Texto exibido para [ligado, desligado]. */
  texts?: [string, string];
  hint?: string;
  className?: string;
}

/** Campo booleano (Switch) ligado ao react-hook-form. */
export function SwitchField<T extends FieldValues>({ control, name, label, texts = ["Sim", "Não"], hint, className }: Props<T>) {
  return (
    <Field id={name} label={label} hint={hint} className={className}>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <label className="flex h-9 items-center gap-3 text-sm">
            <Switch id={name} checked={Boolean(field.value)} onCheckedChange={field.onChange} />
            {field.value ? texts[0] : texts[1]}
          </label>
        )}
      />
    </Field>
  );
}
