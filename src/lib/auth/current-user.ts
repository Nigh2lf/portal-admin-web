import "server-only";

import { cache } from "react";
import { apiFetch } from "@/lib/api/client";

export interface CurrentUser {
  id: string;
  email: string;
  name: string | null;
  role: "ADMIN" | "USER";
  profile_image: string | null;
}

/** Dados do usuário logado (`/users/profile/`); o token só traz nome e permissões. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  try {
    return await apiFetch<CurrentUser>("/users/profile/");
  } catch {
    return null;
  }
});
