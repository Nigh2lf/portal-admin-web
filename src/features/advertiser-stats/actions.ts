"use server";

import { run } from "@/lib/actions/helpers";
import { apiFetch } from "@/lib/api/client";
import { buildQuery } from "@/lib/api/resources";
import type { ActionResult } from "@/lib/api/types";
import { requireSession } from "@/lib/auth/session";
import type { ReportPreview, SendResult } from "./types";

interface Period {
  start: string;
  end: string;
}

/** O e-mail de relatório de um anunciante, renderizado pela API, sem enviar. */
export async function previewReport(advertiser: string, period: Period): Promise<ActionResult<ReportPreview>> {
  await requireSession();
  return run(() => apiFetch<ReportPreview>(`/advertiser-stats/preview/${buildQuery({ advertiser, ...period })}`));
}

/** Coloca na fila o relatório dos anunciantes escolhidos; cada envio aparece em Disparos. */
export async function sendReports(advertisers: string[], period: Period): Promise<ActionResult<SendResult>> {
  await requireSession();
  return run(() => apiFetch<SendResult>("/advertiser-stats/send/", { method: "POST", body: { advertisers, ...period } }));
}
