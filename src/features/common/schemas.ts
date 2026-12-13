import { z } from "zod";

export const nonNegativeInteger = (msg = "Informe um número inteiro.") =>
  z.number({ error: msg }).int(msg).min(0, "Não pode ser negativo.");

export const positiveInteger = (msg = "Informe um número inteiro.") =>
  z.number({ error: msg }).int(msg).min(1, "Deve ser maior que zero.");

/** Decimal opcional (ex.: preço); `null` = não informado. */
export const optionalDecimal = z.number({ error: "Informe um valor válido." }).min(0, "Não pode ser negativo.").nullable();

export const optionalSlug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9-]*$/, "Use apenas letras minúsculas, números e hífens.");

export const requiredSlug = optionalSlug.pipe(z.string().min(1, "Informe o slug."));

export const optionalUrl = z
  .string()
  .trim()
  .refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), "Informe uma URL válida (http/https).");

export const optionalHexColor = z
  .string()
  .trim()
  .refine((v) => v === "" || /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v), "Use o formato #RRGGBB.");

/** Arquivo de imagem selecionado no navegador (ou nada). */
export const optionalFile = z
  .custom<File>((v) => typeof File !== "undefined" && v instanceof File, { message: "Selecione uma imagem." })
  .nullable();

/** Para `register(name, { setValueAs: numberOrNull })` em inputs numéricos opcionais. */
export const numberOrNull = (v: unknown) => (v === "" || v === null || v === undefined ? null : Number(v));
