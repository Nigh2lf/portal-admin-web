export interface RejectedPropertyListItem {
  id: string;
  advertiser: string;
  advertiser_name: string;
  property_reference_code: string;
  reason: string;
  created_at: string;
}

export interface RejectedPropertyDetail extends RejectedPropertyListItem {
  updated_at: string;
}
