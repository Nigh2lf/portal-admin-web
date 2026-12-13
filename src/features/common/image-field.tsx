"use client";

import { useEffect, useMemo, useRef } from "react";
import { ImageIcon, Trash2, Undo2, X } from "lucide-react";
import { Field } from "@/components/form/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  id: string;
  label: string;
  /** URL da imagem já salva (absoluta). */
  currentUrl?: string | null;
  file: File | null | undefined;
  onFile: (f: File | null) => void;
  /** Quando informado, permite marcar a imagem atual para remoção. */
  removed?: boolean;
  onRemove?: (remove: boolean) => void;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
}

/** Input de arquivo com pré-visualização da imagem atual ou da recém-selecionada. */
export function ImageField({ id, label, currentUrl, file, onFile, removed, onRemove, error, hint, required, className }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const newPreview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(
    () => () => {
      if (newPreview) URL.revokeObjectURL(newPreview);
    },
    [newPreview],
  );

  const src = newPreview ?? (removed ? null : (currentUrl ?? null));

  const clearSelection = () => {
    onFile(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <Field id={id} label={label} error={error} hint={hint} required={required} className={className}>
      <div className="flex items-start gap-3">
        <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="" className="size-full object-contain" />
          ) : (
            <ImageIcon className="size-6 text-muted-foreground" aria-hidden />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Input
            ref={inputRef}
            id={id}
            type="file"
            accept="image/*"
            aria-invalid={!!error}
            onChange={(e) => {
              onFile(e.target.files?.[0] ?? null);
              onRemove?.(false);
            }}
          />
          <div className="flex flex-wrap items-center gap-2">
            {file && (
              <Button type="button" variant="ghost" size="sm" onClick={clearSelection}>
                <X data-icon="inline-start" /> Descartar seleção
              </Button>
            )}
            {onRemove && currentUrl && !file && (
              removed ? (
                <Button type="button" variant="ghost" size="sm" onClick={() => onRemove(false)}>
                  <Undo2 data-icon="inline-start" /> Desfazer remoção
                </Button>
              ) : (
                <Button type="button" variant="ghost" size="sm" onClick={() => onRemove(true)}>
                  <Trash2 data-icon="inline-start" /> Remover imagem
                </Button>
              )
            )}
            {removed && !file && <span className="text-xs text-muted-foreground">A imagem será removida ao salvar.</span>}
          </div>
        </div>
      </div>
    </Field>
  );
}
