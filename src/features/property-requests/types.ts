import type { DispatchStatus } from "@/features/dispatches/types";

/** Anunciante apto a receber a encomenda (`GET /property-requests/{id}/partners/`). */
export interface RequestPartner {
  id: string;
  name: string;
  email: string;
  type_label: string;
  /** Último envio desta encomenda para ele; `null` = nunca recebeu. */
  last_status: DispatchStatus | null;
  last_dispatch_at: string | null;
}

/** Parceiros de um portal, rotulados pela cidade principal dele. */
export interface PartnerGroup {
  portal: string;
  portal_name: string;
  city_name: string;
  /** Portal da encomenda ou combinado a ele. */
  is_request_portal: boolean;
  advertisers: RequestPartner[];
}

export interface RequestPartners {
  groups: PartnerGroup[];
  sent_count: number;
}

export interface SendToPartnersResult {
  queued: number;
  skipped: number;
}
