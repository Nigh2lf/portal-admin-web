"use client";

import { Input } from "@/components/ui/input";
import { decimalToBRL, maskBRL, maskPhone } from "@/lib/utils/masks";

type InputProps = React.ComponentProps<typeof Input>;

/**
 * Telefone com máscara "(24) 99999-9116", compatível com `register` do react-hook-form:
 * reescreve o valor digitado antes de repassar o evento.
 */
export function PhoneInput({ onChange, ...props }: InputProps) {
  return (
    <Input
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      placeholder="(00) 00000-0000"
      maxLength={15}
      {...props}
      onChange={(e) => {
        e.target.value = maskPhone(e.target.value);
        onChange?.(e);
      }}
    />
  );
}

interface MoneyInputProps extends Omit<InputProps, "value" | "onChange" | "type"> {
  /** Valor numérico do formulário (`null` = vazio). */
  value: number | null | undefined;
  onChange: (value: number | null) => void;
}

/** Valor em reais com máscara "1.250,00" para campos que o formulário guarda como número (use com `Controller`). */
export function MoneyInput({ value, onChange, placeholder = "0,00", ...props }: MoneyInputProps) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground" aria-hidden>
        R$
      </span>
      <Input
        type="text"
        inputMode="numeric"
        placeholder={placeholder}
        className="pl-9 tabular-nums"
        {...props}
        value={decimalToBRL(value)}
        onChange={(e) => {
          const masked = maskBRL(e.target.value);
          onChange(masked ? Number(masked.replace(/\./g, "").replace(",", ".")) : null);
        }}
      />
    </div>
  );
}
