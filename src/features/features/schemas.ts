import { z } from "zod";
import { nonNegativeInteger, optionalSlug } from "@/features/common/schemas";

export const featureSchema = z.object({
  scope: z.enum(["PROPERTY", "CONDOMINIUM"], { error: "Selecione o escopo." }),
  name: z.string().trim().min(2, "Informe o nome da característica."),
  slug: optionalSlug,
  import_aliases: z.string(),
  is_active: z.boolean(),
  sort_order: nonNegativeInteger(),
});

export type FeatureForm = z.infer<typeof featureSchema>;
