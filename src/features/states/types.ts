export interface StateListItem {
  id: string;
  code: string;
  name: string;
  created_at: string;
}

export interface StateDetail extends StateListItem {
  updated_at: string;
}
