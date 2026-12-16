export interface UserListItem {
  id: string;
  email: string;
  name: string | null;
  profile_image: string | null;
  is_active: boolean;
  role: "ADMIN" | "USER";
  /** Id do Advertiser vinculado, para quem é login de anunciante (aba Clientes). */
  advertiser_id: string | null;
  created_at: string;
}

export interface UserDetail extends UserListItem {
  email_verified: boolean;
  profiles: string[];
  updated_at: string;
}

export const ROLES: Array<{ value: "ADMIN" | "USER"; label: string; description: string }> = [
  { value: "ADMIN", label: "Administrador", description: "Pode gerenciar usuários, papéis e redefinir senhas." },
  { value: "USER", label: "Usuário", description: "Acesso limitado às telas liberadas pelo perfil." },
];
