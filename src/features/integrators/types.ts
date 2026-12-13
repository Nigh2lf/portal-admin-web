export interface IntegratorListItem {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  created_at: string;
}

export interface IntegratorDetail extends IntegratorListItem {
  legacy_id: number | null;
  updated_at: string;
}
