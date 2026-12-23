"use client";

import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface ComboboxOption {
  value: string;
  label: string;
}

/** Sem acento e sem maiúsculas: "petropolis" acha "Petrópolis". */
function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/**
 * Filtro do cmdk: todas as palavras digitadas precisam aparecer no rótulo, em qualquer ordem.
 * Compara só as `keywords` (o rótulo), nunca o `value` do item, que é o id.
 */
function matchWords(_itemValue: string, search: string, keywords?: string[]) {
  const haystack = normalize((keywords ?? []).join(" "));
  const words = normalize(search).split(/\s+/).filter(Boolean);
  return words.every((w) => haystack.includes(w)) ? 1 : 0;
}

interface Props {
  id?: string;
  options: ComboboxOption[];
  value: string | null | undefined;
  onChange: (value: string | null) => void;
  /** Texto do botão sem nada escolhido. */
  placeholder?: string;
  searchPlaceholder?: string;
  /** Mostra a opção vazia no topo da lista (limpa a escolha). */
  allowEmpty?: boolean;
  emptyLabel?: string;
  disabled?: boolean;
  /** Carregando as opções: botão desabilitado com "Carregando…". */
  loading?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
}

/**
 * Select com busca: o botão abre a lista com um campo para digitar e filtrar.
 * Usado em todo select cujas opções vêm do banco (cidades, anunciantes, portais…).
 */
export function Combobox({
  id,
  options,
  value,
  onChange,
  placeholder = "Selecione…",
  searchPlaceholder = "Digite para buscar…",
  allowEmpty = true,
  emptyLabel = "—",
  disabled,
  loading,
  className,
  ...aria
}: Props) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  const choose = (next: string | null) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-label={aria["aria-label"]}
          aria-invalid={aria["aria-invalid"]}
          disabled={disabled || loading}
          className={cn("w-full justify-between font-normal", className)}
        >
          <span className={cn("truncate", !selected && "text-muted-foreground")}>
            {loading ? "Carregando…" : (selected?.label ?? placeholder)}
          </span>
          <ChevronsUpDown className="size-4 shrink-0 opacity-50" aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-64 p-0" align="start">
        <Command filter={matchWords}>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>Nada encontrado.</CommandEmpty>
            <CommandGroup>
              {allowEmpty && (
                <CommandItem value="__vazio" keywords={[emptyLabel]} onSelect={() => choose(null)}>
                  <Check className={cn("size-4", value ? "opacity-0" : "opacity-100")} aria-hidden />
                  <span className="text-muted-foreground">{emptyLabel}</span>
                </CommandItem>
              )}
              {options.map((o) => (
                // `value` é o id (dois rótulos iguais não se confundem); a busca usa o rótulo.
                <CommandItem key={o.value} value={o.value} keywords={[o.label]} onSelect={() => choose(o.value)}>
                  <Check className={cn("size-4", o.value === value ? "opacity-100" : "opacity-0")} aria-hidden />
                  <span className="truncate">{o.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
