import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { PostForm } from "@/features/blog/post-form";
import type { PostDetail } from "@/features/blog/types";
import { mediaUrl } from "@/features/shared/media";
import { ApiError } from "@/lib/api/client";
import { resource } from "@/lib/api/resources";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Editar post" };

export default async function EditPostPage({ params }: PageProps<"/blog/[id]">) {
  await requirePermission("blog_post", "update");
  const { id } = await params;
  const post = await resource.get<PostDetail>("blog-posts", id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });
  if (!post) notFound();
  return (
    <>
      <PageHeader title={post.title} description={`/${post.slug}`} crumbs={[{ label: "Blog", href: "/blog" }, { label: "Editar" }]} />
      {/* A API devolve a capa como caminho relativo; resolvemos no servidor antes de ir ao client. */}
      <PostForm post={{ ...post, cover_image_url: mediaUrl(post.cover_image_url) }} />
    </>
  );
}
