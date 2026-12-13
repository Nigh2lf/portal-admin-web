import { z } from "zod";
import { requiredSlug } from "@/features/common/schemas";

export const integratorSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do integrador."),
  slug: requiredSlug,
  is_active: z.boolean(),
});

export type IntegratorForm = z.infer<typeof integratorSchema>;
