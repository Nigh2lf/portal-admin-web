import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TASK_STATUS, type TaskStatus } from "./types";

const STYLES: Record<TaskStatus, string> = {
  RUNNING: "border-warning/40 text-warning",
  SUCCESS: "border-success/30 text-success",
  FAILED: "border-destructive/40 text-destructive",
};

const POINTS: Record<TaskStatus, string> = {
  RUNNING: "bg-warning animate-pulse",
  SUCCESS: "bg-success",
  FAILED: "bg-destructive",
};

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return (
    <Badge variant="outline" className={cn("gap-1.5 font-medium", STYLES[status] ?? "text-muted-foreground")}>
      <span className={cn("size-1.5 rounded-full", POINTS[status] ?? "bg-muted-foreground/50")} aria-hidden />
      {TASK_STATUS[status] ?? status}
    </Badge>
  );
}
