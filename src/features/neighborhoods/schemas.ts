import { z } from "zod";
import { optionalSlug } from "@/features/common/schemas";

export const neighborhoodSchema = z.object({
  /** Só para filtrar o select de cidades; não é enviado à API. */
  state: z.string(),
  city: z.string().min(1, "Selecione a cidade."),
  name: z.string().trim().min(2, "Informe o nome do bairro."),
  slug: optionalSlug,
  /** Um alias por linha; convertido em lista no envio. */
  import_aliases: z.string(),
  is_active: z.boolean(),
});

export type NeighborhoodForm = z.infer<typeof neighborhoodSchema>;
