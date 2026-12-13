"use server";

import { redirect } from "next/navigation";
import type { ActionResult } from "@/lib/api/types";
import { authenticate, endSession } from "./session";

export async function signIn(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const email = String(form.get("email") ?? "");
  const password = String(form.get("senha") ?? "");
  const next = String(form.get("next") ?? "");
  if (!email || !password) return { ok: false, message: "Informe e-mail e senha." };
  const r = await authenticate(email, password);
  if (!r.ok) return { ok: false, message: r.message };
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
}

export async function signOut() {
  await endSession();
  redirect("/login");
}
