import { z } from "zod";
import { optionalSlug } from "@/features/common/schemas";

export const citySchema = z.object({
  state: z.string().min(1, "Selecione o estado."),
  name: z.string().trim().min(2, "Informe o nome da cidade."),
  slug: optionalSlug,
  /** Um alias por linha; convertido em lista no envio. */
  import_aliases: z.string(),
  is_active: z.boolean(),
});

export type CityForm = z.infer<typeof citySchema>;
