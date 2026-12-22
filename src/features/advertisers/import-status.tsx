import { Badge } from "@/components/ui/badge";
import { RunStatusBadge } from "@/features/imports/status-badges";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/utils/format";
import {
  XML_IMPORT_STATUS_DESCRIPTION,
  XML_IMPORT_STATUS_LABEL,
  type AdvertiserListItem,
  type XmlImportStatus,
} from "./types";

const STYLES: Record<XmlImportStatus, string> = {
  ACTIVE: "border-success/30 text-success",
  NOT_PUBLISHED: "border-warning/40 text-warning",
  INACTIVE: "border-destructive/40 text-destructive",
  NO_XML: "text-muted-foreground",
};

const DOTS: Record<XmlImportStatus, string> = {
  ACTIVE: "bg-success",
  NOT_PUBLISHED: "bg-warning",
  INACTIVE: "bg-destructive",
  NO_XML: "bg-muted-foreground/50",
};

/** Se o anunciante entra na importação XML da madrugada, com o motivo na dica. */
export function XmlImportStatusBadge({ status }: { status: XmlImportStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn("gap-1.5 font-medium", STYLES[status] ?? "text-muted-foreground")}
      title={XML_IMPORT_STATUS_DESCRIPTION[status]}
    >
      <span className={cn("size-1.5 rounded-full", DOTS[status] ?? "bg-muted-foreground/50")} aria-hidden />
      {XML_IMPORT_STATUS_LABEL[status] ?? status}
    </Badge>
  );
}

/** Resultado e data da execução mais recente; "—" quando nunca importou. */
export function LastImportCell({ advertiser }: { advertiser: AdvertiserListItem }) {
  if (!advertiser.last_run_status) return <span className="text-muted-foreground">—</span>;
  return (
    <div className="flex flex-col items-start gap-0.5">
      <RunStatusBadge status={advertiser.last_run_status} />
      <span className="text-xs whitespace-nowrap text-muted-foreground">{formatDate(advertiser.last_run_at, true)}</span>
    </div>
  );
}
