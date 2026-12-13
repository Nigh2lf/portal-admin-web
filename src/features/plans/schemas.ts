import { z } from "zod";
import { optionalDecimal, nonNegativeInteger, requiredSlug } from "@/features/common/schemas";

export const planSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do plano."),
  slug: requiredSlug,
  monthly_price: optionalDecimal,
  property_limit: nonNegativeInteger(),
  photo_limit: nonNegativeInteger(),
  featured_limit: nonNegativeInteger(),
  has_realtor_page: z.boolean(),
  receives_property_requests: z.boolean(),
  has_hotsite: z.boolean(),
  is_owner_only: z.boolean(),
  is_recommended: z.boolean(),
  is_active: z.boolean(),
  sort_order: nonNegativeInteger(),
});

export type PlanForm = z.infer<typeof planSchema>;
