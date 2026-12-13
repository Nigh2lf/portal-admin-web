"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ImageOff, Wand2 } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { Field, FormSection } from "@/components/form/field";
import { FormFooter } from "@/components/form/form-footer";
import { applyErrors, errorMessage } from "@/components/form/helpers";
import { SelectLookup } from "@/components/form/select-lookup";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { datetimeLocalToIso, isoToDatetimeLocal } from "@/features/shared/dates";
import { saveResource, saveResourceMultipart } from "@/lib/actions/crud";
import { slugify } from "@/lib/utils/format";
import type { PostDetail } from "./types";

const MAX_SIZE = 5 * 1024 * 1024;

const schema = z.object({
  portal: z.string().nullable(),
  title: z.string().trim().min(2, "Informe o título.").max(200, "Máximo de 200 caracteres."),
  slug: z
    .string()
    .trim()
    .max(220, "Máximo de 220 caracteres.")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use apenas letras minúsculas, números e hifens.")
    .or(z.literal("")),
  excerpt: z.string().trim().max(400, "Máximo de 400 caracteres."),
  body: z.string().trim().min(1, "Informe o conteúdo."),
  author_name: z.string().trim().max(100, "Máximo de 100 caracteres."),
  is_published: z.boolean(),
  published_at: z.string(),
});
type Values = z.infer<typeof schema>;

export function PostForm({ post }: { post: PostDetail | null }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [coverError, setCoverError] = useState<string | null>(null);

  const { register, control, handleSubmit, setError, setValue, getValues, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      portal: post?.portal ?? null,
      title: post?.title ?? "",
      slug: post?.slug ?? "",
      excerpt: post?.excerpt ?? "",
      body: post?.body ?? "",
      author_name: post?.author_name ?? "",
      is_published: post?.is_published ?? false,
      published_at: isoToDatetimeLocal(post?.published_at),
    },
  });
  const title = useWatch({ control, name: "title" });

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const currentCover = !removeCover && !file ? post?.cover_image_url ?? null : null;
  const shownImage = preview ?? currentCover;

  const chooseFile = (f: File | null) => {
    setCoverError(null);
    if (!f) return setFile(null);
    if (!f.type.startsWith("image/")) return setCoverError("Selecione um arquivo de imagem.");
    if (f.size > MAX_SIZE) return setCoverError("A imagem deve ter até 5 MB.");
    setRemoveCover(false);
    setFile(f);
  };

  const onSubmit = handleSubmit(async (v) => {
    const body: Record<string, unknown> = { ...v, published_at: datetimeLocalToIso(v.published_at) };
    if (removeCover && !file && post?.cover_image_url) body.cover_image = null;

    const r = await saveResource<PostDetail>("blog-posts", post?.id ?? null, body, ["/blog"]);
    if (!r.ok) {
      applyErrors(setError, r);
      toast.error(errorMessage(r));
      return;
    }

    const id = r.data?.id ?? post?.id;
    if (file && id) {
      const fd = new FormData();
      fd.append("cover_image", file);
      const rc = await saveResourceMultipart<PostDetail>("blog-posts", id, fd, ["/blog"]);
      if (!rc.ok) {
        setCoverError(rc.errors?.cover_image?.join(" ") ?? rc.message ?? "Não foi possível enviar a capa.");
        toast.error("Post salvo, mas a capa não foi enviada.");
        router.replace(`/blog/${id}`);
        router.refresh();
        return;
      }
    }

    toast.success(r.message);
    router.push("/blog");
    router.refresh();
  });

  return (
    <form onSubmit={onSubmit} className="flex max-w-4xl flex-col gap-6">
      <FormSection title="Post">
        <Field id="title" label="Título" error={errors.title?.message} required className="sm:col-span-2">
          <Input id="title" {...register("title")} aria-invalid={!!errors.title} />
        </Field>
        <Field id="slug" label="Slug" error={errors.slug?.message} hint="Opcional: gerado a partir do título quando vazio. Precisa ser único.">
          <div className="flex gap-2">
            <Input id="slug" placeholder="meu-post" {...register("slug")} aria-invalid={!!errors.slug} />
            <Button type="button" variant="outline" size="icon-lg" aria-label="Gerar slug a partir do título" title="Gerar a partir do título" disabled={!title} onClick={() => setValue("slug", slugify(getValues("title")), { shouldDirty: true, shouldValidate: true })}>
              <Wand2 />
            </Button>
          </div>
        </Field>
        <Field id="portal" label="Portal" error={errors.portal?.message} hint="Deixe em branco para publicar em todos os portais.">
          <Controller
            control={control}
            name="portal"
            render={({ field }) => <SelectLookup id="portal" resource="portals" value={field.value} onChange={field.onChange} placeholder="Todos os portais" />}
          />
        </Field>
        <Field id="author_name" label="Autor" error={errors.author_name?.message}>
          <Input id="author_name" {...register("author_name")} aria-invalid={!!errors.author_name} />
        </Field>
        <Field id="excerpt" label="Resumo" error={errors.excerpt?.message} hint="Até 400 caracteres; aparece na listagem do blog." className="sm:col-span-2">
          <Textarea id="excerpt" rows={3} {...register("excerpt")} aria-invalid={!!errors.excerpt} />
        </Field>
        <Field id="body" label="Conteúdo" error={errors.body?.message} required hint="Aceita HTML (títulos, parágrafos, listas, imagens, links)." className="sm:col-span-2">
          <Textarea id="body" rows={16} className="min-h-72 font-mono text-sm" {...register("body")} aria-invalid={!!errors.body} />
        </Field>
      </FormSection>

      <FormSection title="Imagem de capa" description="JPG, PNG ou WebP de até 5 MB. A capa é enviada após salvar o post.">
        <Field id="cover_image" label="Arquivo" error={coverError ?? undefined}>
          <Input id="cover_image" type="file" accept="image/*" onChange={(e) => chooseFile(e.target.files?.[0] ?? null)} aria-invalid={!!coverError} />
        </Field>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Pré-visualização</span>
          {shownImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shownImage} alt="Capa do post" className="aspect-video w-full max-w-sm rounded-lg border object-cover" />
          ) : (
            <div className="flex aspect-video w-full max-w-sm items-center justify-center rounded-lg border border-dashed text-muted-foreground">
              <ImageOff className="size-6" aria-hidden />
              <span className="ml-2 text-sm">{removeCover ? "A capa será removida ao salvar" : "Sem capa"}</span>
            </div>
          )}
          <div className="flex gap-2">
            {file && (
              <Button type="button" variant="ghost" size="sm" onClick={() => chooseFile(null)}>Descartar seleção</Button>
            )}
            {post?.cover_image_url && !file && (
              <Button type="button" variant={removeCover ? "outline" : "ghost"} size="sm" onClick={() => setRemoveCover((v) => !v)}>
                {removeCover ? "Manter capa atual" : "Remover capa"}
              </Button>
            )}
          </div>
        </div>
      </FormSection>

      <FormSection title="Publicação">
        <Field id="published_at" label="Publicado em" error={errors.published_at?.message} hint="Opcional. Data e hora de publicação.">
          <Input id="published_at" type="datetime-local" {...register("published_at")} aria-invalid={!!errors.published_at} />
        </Field>
        <Field id="is_published" label="Status">
          <Controller
            control={control}
            name="is_published"
            render={({ field }) => (
              <label className="flex h-8 items-center gap-3 text-sm">
                <Switch id="is_published" checked={field.value} onCheckedChange={field.onChange} />
                {field.value ? "Publicado: visível no blog" : "Rascunho: oculto"}
              </label>
            )}
          />
        </Field>
      </FormSection>

      <FormFooter backHref="/blog" saving={isSubmitting} />
    </form>
  );
}
