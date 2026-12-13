export interface BlockedSenderListItem {
  id: string;
  email: string;
  ip_address: string | null;
  reason: string;
  is_active: boolean;
  created_at: string;
}

export interface BlockedSenderDetail extends BlockedSenderListItem {
  legacy_id: number | null;
  updated_at: string;
}
