import { z } from "zod";

/** Inteiro opcional vindo de `<input type="number">`; fica como string no form e vira `null`/número no envio. */
const optionalInteger = z.string().trim().refine((v) => v === "" || /^\d+$/.test(v), "Informe um número inteiro (ou deixe em branco).");

export function integerOrNull(v: string): number | null {
  return v.trim() === "" ? null : Number(v);
}

const text = (max: number) => z.string().trim().max(max, `Máximo de ${max} caracteres.`);
const optionalUrl = (max: number) =>
  z.string().trim().max(max, `Máximo de ${max} caracteres.`).refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), "Informe uma URL válida (http:// ou https://).");

export const integrationSchema = z.object({
  integrator: z.string().nullable(),
  xml_url: optionalUrl(300),
  xml_default_url: optionalUrl(300),
  api_token: text(100),
  vista_portal_key: text(100),
  vista_customer_code: text(100),
  vista_customer_key: text(50),
  vista_api_url: optionalUrl(200),
  save_all_images: z.boolean(),
  skip_thumbnails: z.boolean(),
  is_active: z.boolean(),
});

export const advertiserSchema = z
  .object({
    type: z.enum(["OWNER", "BROKER", "AGENCY"]),
    name: text(120).min(2, "Informe o nome."),
    slug: text(140),
    document: text(18),
    email: z.string().trim().max(120).email("E-mail inválido."),
    phone: text(30),
    phone_secondary: text(30),
    whatsapp: text(30),
    website: optionalUrl(200),
    address: text(300),
    creci: text(20),
    contact_name: text(80),
    responsible_broker: text(80),
    notes: z.string().trim(),
    coupon: text(45),
    portal: z.string().min(1, "Selecione o portal."),
    plan: z.string().min(1, "Selecione o plano."),
    is_published: z.boolean(),
    notify_by_email: z.boolean(),
    has_hotsite: z.boolean(),
    has_realtor_page: z.boolean(),
    receives_property_requests: z.boolean(),
    property_limit: optionalInteger,
    photo_limit: optionalInteger,
    featured_limit: optionalInteger,
    super_featured_limit: optionalInteger,
    accepted_terms_at: z.string(),
    cities: z.array(z.string()),
    has_integration: z.boolean(),
    integration: integrationSchema,
    remove_logo: z.boolean(),
  })
  .superRefine((v, ctx) => {
    const digits = v.document.replace(/\D/g, "");
    if (digits && digits.length !== 11 && digits.length !== 14) {
      ctx.addIssue({ code: "custom", path: ["document"], message: "Informe um CPF (11 dígitos) ou CNPJ (14 dígitos)." });
    }
  });

export type AdvertiserForm = z.infer<typeof advertiserSchema>;
