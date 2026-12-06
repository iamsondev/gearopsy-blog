import { prisma } from "@repo/db";
import { requireAdminSession } from "@/lib/auth-guard";
import { TaxonomyManager } from "@/components/admin/taxonomy-manager";

export default async function AdminTagsPage() {
  await requireAdminSession();

  const tags = await prisma.tag.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { posts: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tags</h1>
        <p className="text-sm text-muted-foreground">
          Manage article tags. Tags in use cannot be deleted.
        </p>
      </div>
      <TaxonomyManager
        kind="tag"
        items={tags.map((t) => ({
          id: t.id,
          name: t.name,
          slug: t.slug,
          postCount: t._count.posts,
        }))}
      />
    </div>
  );
}
