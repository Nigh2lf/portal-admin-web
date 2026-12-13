export type FeatureScope = "PROPERTY" | "CONDOMINIUM";

export interface FeatureListItem {
  id: string;
  scope: FeatureScope;
  name: string;
  slug: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface FeatureDetail extends FeatureListItem {
  legacy_id: number | null;
  updated_at: string;
}

export const SCOPES: Array<{ value: FeatureScope; label: string; description: string }> = [
  { value: "PROPERTY", label: "Imóvel", description: "Infraestrutura do próprio imóvel (ex.: churrasqueira, ar-condicionado)." },
  { value: "CONDOMINIUM", label: "Condomínio", description: "Infraestrutura do condomínio (ex.: piscina, salão de festas)." },
];

export const SCOPE_LABEL: Record<FeatureScope, string> = { PROPERTY: "Imóvel", CONDOMINIUM: "Condomínio" };
