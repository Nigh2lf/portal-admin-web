import { z } from "zod";
import { nonNegativeInteger, optionalSlug } from "@/features/common/schemas";

export const propertyTypeSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do tipo."),
  slug: optionalSlug,
  /** Um alias por linha; convertido em lista no envio. */
  import_aliases: z.string(),
  mercadolivre_category: z.string().trim().max(70, "Máximo de 70 caracteres."),
  is_residential: z.boolean(),
  is_active: z.boolean(),
  sort_order: nonNegativeInteger(),
});

export type PropertyTypeForm = z.infer<typeof propertyTypeSchema>;
