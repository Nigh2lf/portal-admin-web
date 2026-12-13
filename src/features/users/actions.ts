"use server";

import { revalidatePath } from "next/cache";
import { run } from "@/lib/actions/helpers";
import { resource } from "@/lib/api/resources";
import type { ActionResult } from "@/lib/api/types";
import { hashPassword, requireSession } from "@/lib/auth/session";
import type { UserDetail } from "./types";
import { passwordSchema, userSchema, type PasswordForm, type UserForm } from "./schemas";

/** Cria/atualiza usuário; a senha vai no formato MD5 maiúsculo exigido pela API. */
export async function saveUser(id: string | null, data: UserForm): Promise<ActionResult<UserDetail>> {
  await requireSession();
  const parsed = userSchema.safeParse(data);
  if (!parsed.success) return { ok: false, message: "Dados inválidos.", errors: zodToErrors(parsed.error) };
  const { password, password_confirm: _c, ...rest } = parsed.data;
  void _c;
  if (!id && !password) return { ok: false, errors: { password: ["Senha é obrigatória."] } };
  const body: Record<string, unknown> = { ...rest };
  if (password) body.password = hashPassword(password);
  const r = await run(
    () => (id ? resource.update<UserDetail>("users", id, body) : resource.create<UserDetail>("users", body)),
    id ? "Usuário atualizado." : "Usuário criado.",
  );
  if (r.ok) revalidatePath("/usuarios");
  return r;
}

export async function changeMyPassword(data: PasswordForm): Promise<ActionResult> {
  const session = await requireSession();
  const parsed = passwordSchema.safeParse(data);
  if (!parsed.success) return { ok: false, message: "Dados inválidos.", errors: zodToErrors(parsed.error) };
  return run(
    () => resource.update("users", session.user_id, { old_password: hashPassword(parsed.data.old_password), password: hashPassword(parsed.data.password) }),
    "Senha alterada.",
  );
}

function zodToErrors(error: { issues: Array<{ path: PropertyKey[]; message: string }> }) {
  const out: Record<string, string[]> = {};
  for (const i of error.issues) {
    const k = String(i.path[0] ?? "non_field_errors");
    (out[k] ??= []).push(i.message);
  }
  return out;
}
