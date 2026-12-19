import Link from "next/link";
import { PostStatus, PostType, prisma, type Prisma } from "@repo/db";
import { Plus } from "lucide-react";
import { requireAdminSession } from "@/lib/auth-guard";
import { PostsTable } from "@/components/admin/posts-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AdminPostsPageProps {
  searchParams: Promise<{
    q?: string;
    status?: string;
    category?: string;
    type?: string;
    page?: string;
  }>;
}

const PAGE_SIZE = 15;

export default async function AdminPostsPage({
  searchParams,
}: AdminPostsPageProps) {
  await requireAdminSession();
  const params = await searchParams;

  const q = params.q?.trim() || "";
  const status =
    params.status === PostStatus.DRAFT || params.status === PostStatus.PUBLISHED
      ? params.status
      : undefined;
  const type = Object.values(PostType).includes(params.type as PostType)
    ? (params.type as PostType)
    : undefined;
  const categoryId = params.category?.trim() || undefined;
  const page = Math.max(1, Number(params.page) || 1);

  const where: Prisma.PostWhereInput = {
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { slug: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(status ? { status } : {}),
    ...(type ? { type } : {}),
    ...(categoryId ? { categoryId } : {}),
  };

  const [posts, total, categories] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        type: true,
        publishedAt: true,
        updatedAt: true,
        category: { select: { name: true } },
      },
    }),
    prisma.post.count({ where }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Posts</h1>
          <p className="text-sm text-muted-foreground">
            {total} total post{total === 1 ? "" : "s"}
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/posts/new">
            <Plus className="mr-1.5 h-4 w-4" />
            New Post
          </Link>
        </Button>
      </div>

      <form
        method="GET"
        className="grid gap-3 rounded-md border bg-background p-3 sm:grid-cols-2 lg:grid-cols-5"
      >
        <Input
          name="q"
          defaultValue={q}
          placeholder="Search title or slug..."
        />
        <select
          name="status"
          defaultValue={status || ""}
          className="h-9 rounded-md border bg-background px-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value={PostStatus.PUBLISHED}>Published</option>
          <option value={PostStatus.DRAFT}>Draft</option>
        </select>
        <select
          name="category"
          defaultValue={categoryId || ""}
          className="h-9 rounded-md border bg-background px-3 text-sm"
        >
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <select
          name="type"
          defaultValue={type || ""}
          className="h-9 rounded-md border bg-background px-3 text-sm"
        >
          <option value="">All types</option>
          {Object.values(PostType).map((t) => (
            <option key={t} value={t}>
              {t.replace("_", " ")}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <Button type="submit" variant="secondary" className="flex-1">
            Filter
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin/posts">Reset</Link>
          </Button>
        </div>
      </form>

      <PostsTable
        posts={posts.map((p) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          status: p.status,
          type: p.type,
          publishedAt: p.publishedAt ? p.publishedAt.toISOString() : null,
          updatedAt: p.updatedAt.toISOString(),
          categoryName: p.category.name,
        }))}
      />

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Button asChild variant="outline" size="sm">
                <Link
                  href={`/admin/posts?${new URLSearchParams({
                    ...(q ? { q } : {}),
                    ...(status ? { status } : {}),
                    ...(categoryId ? { category: categoryId } : {}),
                    ...(type ? { type } : {}),
                    page: String(page - 1),
                  }).toString()}`}
                >
                  Previous
                </Link>
              </Button>
            )}
            {page < totalPages && (
              <Button asChild variant="outline" size="sm">
                <Link
                  href={`/admin/posts?${new URLSearchParams({
                    ...(q ? { q } : {}),
                    ...(status ? { status } : {}),
                    ...(categoryId ? { category: categoryId } : {}),
                    ...(type ? { type } : {}),
                    page: String(page + 1),
                  }).toString()}`}
                >
                  Next
                </Link>
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
