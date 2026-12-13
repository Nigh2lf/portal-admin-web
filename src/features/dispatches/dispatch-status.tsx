import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { FAILURE_EVENTS, DISPATCH_STATUS, eventLabel, type DispatchStatus } from "./types";

const STYLES: Record<DispatchStatus, string> = {
  PENDING: "border-warning/40 text-warning",
  SENT: "border-success/30 text-success",
  FAILED: "border-destructive/40 text-destructive",
};

const POINTS: Record<DispatchStatus, string> = {
  PENDING: "bg-warning animate-pulse",
  SENT: "bg-success",
  FAILED: "bg-destructive",
};

export function DispatchStatusBadge({ status }: { status: DispatchStatus }) {
  return (
    <Badge variant="outline" className={cn("gap-1.5 font-medium", STYLES[status] ?? "text-muted-foreground")}>
      <span className={cn("size-1.5 rounded-full", POINTS[status] ?? "bg-muted-foreground/50")} aria-hidden />
      {DISPATCH_STATUS[status] ?? status}
    </Badge>
  );
}

/** Último evento de entrega informado pelo provedor; vazio enquanto não houver. */
export function DeliveryEventBadge({ event }: { event: string }) {
  if (!event) return <span className="text-muted-foreground">—</span>;
  return (
    <Badge variant="outline" className={cn("font-medium", FAILURE_EVENTS.has(event) ? "border-destructive/40 text-destructive" : "text-muted-foreground")}>
      {eventLabel(event)}
    </Badge>
  );
}
