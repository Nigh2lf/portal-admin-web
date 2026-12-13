import { z } from "zod";
import { optionalFile } from "@/features/common/schemas";

/** `requireHome` = criação (a API exige `home_image` no POST). */
export const bannerSchema = (requireHome: boolean) =>
  z
    .object({
      /** `null` = vale para todos os portais. */
      portal: z.string().nullable(),
      home_image: optionalFile,
      inner_image: optionalFile,
      remove_inner_image: z.boolean(),
      is_active: z.boolean(),
    })
    .superRefine((v, ctx) => {
      if (requireHome && !v.home_image) ctx.addIssue({ code: "custom", path: ["home_image"], message: "Selecione a imagem da home." });
    });

export type BannerForm = z.infer<ReturnType<typeof bannerSchema>>;
