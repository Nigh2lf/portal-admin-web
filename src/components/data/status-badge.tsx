import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function StatusBadge({ active, labels = ["Ativo", "Inativo"] }: { active: boolean; labels?: [string, string] }) {
  return (
    <Badge variant="outline" className={cn("gap-1.5 font-medium", active ? "border-success/30 text-success" : "text-muted-foreground")}>
      <span className={cn("size-1.5 rounded-full", active ? "bg-success" : "bg-muted-foreground/50")} aria-hidden />
      {active ? labels[0] : labels[1]}
    </Badge>
  );
}
