import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { EVENTOS_COM_FALHA, STATUS_DISPARO, rotuloEvento, type StatusDisparo } from "./types";

const ESTILOS: Record<StatusDisparo, string> = {
  PENDING: "border-warning/40 text-warning",
  SENT: "border-success/30 text-success",
  FAILED: "border-destructive/40 text-destructive",
};

const PONTOS: Record<StatusDisparo, string> = {
  PENDING: "bg-warning animate-pulse",
  SENT: "bg-success",
  FAILED: "bg-destructive",
};

export function StatusDisparoBadge({ status }: { status: StatusDisparo }) {
  return (
    <Badge variant="outline" className={cn("gap-1.5 font-medium", ESTILOS[status] ?? "text-muted-foreground")}>
      <span className={cn("size-1.5 rounded-full", PONTOS[status] ?? "bg-muted-foreground/50")} aria-hidden />
      {STATUS_DISPARO[status] ?? status}
    </Badge>
  );
}

/** Último evento de entrega informado pelo provedor; vazio enquanto não houver. */
export function EventoEntregaBadge({ evento }: { evento: string }) {
  if (!evento) return <span className="text-muted-foreground">—</span>;
  return (
    <Badge variant="outline" className={cn("font-medium", EVENTOS_COM_FALHA.has(evento) ? "border-destructive/40 text-destructive" : "text-muted-foreground")}>
      {rotuloEvento(evento)}
    </Badge>
  );
}
