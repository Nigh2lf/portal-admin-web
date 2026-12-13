export interface CityListItem {
  id: string;
  name: string;
  slug: string;
  state: string;
  state_code: string;
  state_name: string;
  is_active: boolean;
  created_at: string;
}

export interface CityDetail extends CityListItem {
  import_aliases: string[];
  legacy_id: number | null;
  updated_at: string;
}
