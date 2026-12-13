import { PageHeader } from "@/components/layout/page-header";
import { PostForm } from "@/features/blog/post-form";
import { requirePermission } from "@/lib/auth/session";

export const metadata = { title: "Novo post" };

export default async function NewPostPage() {
  await requirePermission("blog_post", "create");
  return (
    <>
      <PageHeader title="Novo post" crumbs={[{ label: "Blog", href: "/blog" }, { label: "Novo" }]} />
      <PostForm post={null} />
    </>
  );
}
