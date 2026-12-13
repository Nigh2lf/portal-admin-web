export interface CacheScope {
  value: string;
  label: string;
}

export interface CacheCleanup {
  at: string;
  origin: "manual" | "batch";
  user: string;
  portal: string;
  scopes: string[];
  items: string[];
  site_ok: boolean | null;
  site_error: string;
}

export interface CacheStatus {
  enabled: boolean;
  backend: string;
  site_configured: boolean;
  scopes: CacheScope[];
  portals: Array<{ slug: string; name: string }>;
  history: CacheCleanup[];
}

export interface CleanupRequest {
  portal: string;
  scopes: string[];
  property_code: string;
}

export interface CleanupResult {
  tags: string[];
  site: { ok: boolean; status: number | null; error: string } | null;
}
