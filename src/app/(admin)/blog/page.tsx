import Link from "next/link";
import { ImageOff, Plus } from "lucide-react";
import { DataTable } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { RowActions } from "@/components/data/row-actions";
import { StatusBadge } from "@/components/data/status-badge";
import { Toolbar } from "@/components/data/toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import type { PostListItem } from "@/features/blog/types";
import { portalSelectFilter } from "@/features/shared/filters";
import { mediaUrl } from "@/features/shared/media";
import { listParamsFrom, resource } from "@/lib/api/resources";
import { hasPermission, requirePermission } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata = { title: "Blog" };

export default async function BlogPage({ searchParams }: PageProps<"/blog">) {
  const session = await requirePermission("blog_post");
  const params = listParamsFrom(await searchParams, ["portal", "is_published"], { ordering: "-published_at" });
  const [page, fPortal] = await Promise.all([resource.list<PostListItem>("blog-posts", params), portalSelectFilter()]);

  return (
    <>
      <PageHeader
        title="Blog"
        description="Posts publicados nos portais. Sem portal, o post vale para todos."
        crumbs={[{ label: "Blog" }]}
        actions={
          hasPermission(session, "blog_post", "create") && (
            <Button asChild>
              <Link href="/blog/novo"><Plus data-icon="inline-start" /> Novo post</Link>
            </Button>
          )
        }
      />
      <Toolbar
        placeholder="Buscar por título, slug, resumo ou autor…"
        filters={[fPortal, { name: "is_published", label: "Status", options: [{ value: "true", label: "Publicados" }, { value: "false", label: "Rascunhos" }] }]}
      />
      <DataTable
        rows={page.results}
        currentOrdering={params.ordering as string}
        columns={[
          {
            key: "cover_image_url",
            title: "Capa",
            className: "w-20",
            render: (p) =>
              p.cover_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={mediaUrl(p.cover_image_url) ?? undefined} alt="" className="h-10 w-16 rounded border object-cover" />
              ) : (
                <div className="flex h-10 w-16 items-center justify-center rounded border border-dashed text-muted-foreground" aria-hidden>
                  <ImageOff className="size-4" />
                </div>
              ),
          },
          {
            key: "title",
            title: "Título",
            sortable: "title",
            render: (p) => (
              <div className="flex flex-col">
                <Link href={`/blog/${p.id}`} className="font-medium hover:underline">{p.title}</Link>
                <span className="font-mono text-xs text-muted-foreground">/{p.slug}</span>
              </div>
            ),
          },
          { key: "portal_name", title: "Portal", render: (p) => p.portal_name ?? <span className="text-muted-foreground">Todos</span> },
          { key: "author_name", title: "Autor", render: (p) => p.author_name || "—" },
          { key: "is_published", title: "Status", sortable: "is_published", render: (p) => <StatusBadge active={p.is_published} labels={["Publicado", "Rascunho"]} /> },
          { key: "published_at", title: "Publicado em", sortable: "published_at", render: (p) => formatDate(p.published_at, true) },
        ]}
        actions={(p) => (
          <RowActions
            id={p.id}
            editHref={`/blog/${p.id}`}
            resource="blog-posts"
            label={`o post "${p.title}"`}
            revalidate={["/blog"]}
            canEdit={hasPermission(session, "blog_post", "update")}
            canDelete={hasPermission(session, "blog_post", "delete")}
          />
        )}
        empty={{ title: "Nenhum post cadastrado" }}
      />
      <PaginationBar page={page} />
    </>
  );
}
