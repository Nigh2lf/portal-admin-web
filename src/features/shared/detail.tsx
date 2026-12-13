import { cn } from "@/lib/utils";

export interface ItemDetail {
  label: string;
  value: React.ReactNode;
  /** Ocupa a linha inteira na grade. */
  wide?: boolean;
}

/** Seção de página de detalhe (somente leitura), no mesmo visual de `FormSection`. */
export function DetailSection({ title, description, children, className }: { title: string; description?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border bg-card p-5", className)}>
      <header className="mb-4">
        <h2 className="font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </header>
      {children}
    </section>
  );
}

/** Lista rótulo/valor em grade de duas colunas; valores vazios viram "—". */
export function DetailList({ items }: { items: ItemDetail[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
      {items.map((i) => (
        <div key={i.label} className={cn("flex flex-col gap-0.5", i.wide && "sm:col-span-2")}>
          <dt className="text-xs font-medium text-muted-foreground">{i.label}</dt>
          <dd className="break-words">{i.value === null || i.value === undefined || i.value === "" ? "—" : i.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Texto longo (mensagem, detalhes) preservando quebras de linha. */
export function LongText({ text, empty = "Sem conteúdo." }: { text: string | null | undefined; empty?: string }) {
  if (!text) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{text}</p>;
}
