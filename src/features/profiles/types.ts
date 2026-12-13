export interface ProfileListItem {
  id: string;
  name: string;
  is_active: boolean;
  created_at: string;
}

export interface ProfileDetail extends ProfileListItem {
  permissions: string[];
  updated_at: string;
}

export type PermissionType = "READ" | "CREATE" | "UPDATE" | "DELETE" | "OPTIONS";

export interface MenuPermission {
  id: string;
  menu: string;
  name: string;
  type: PermissionType;
}

export interface MenuWithPermissions {
  id: string;
  name: string;
  view: string | null;
  permissions: MenuPermission[];
}

export const PERMISSION_TYPES: Array<{ type: PermissionType; label: string }> = [
  { type: "READ", label: "Ver" },
  { type: "CREATE", label: "Criar" },
  { type: "UPDATE", label: "Editar" },
  { type: "DELETE", label: "Excluir" },
];
