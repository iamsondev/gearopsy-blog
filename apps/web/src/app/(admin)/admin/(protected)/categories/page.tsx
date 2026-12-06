import { prisma } from "@repo/db";
import { requireAdminSession } from "@/lib/auth-guard";
import { TaxonomyManager } from "@/components/admin/taxonomy-manager";

export default async function AdminCategoriesPage() {
  await requireAdminSession();

  const categories = await prisma.category.findMany({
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
        <h1 className="text-2xl font-bold tracking-tight">Categories</h1>
        <p className="text-sm text-muted-foreground">
          Manage blog categories. Categories with posts cannot be deleted.
        </p>
      </div>
      <TaxonomyManager
        kind="category"
        items={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description,
          postCount: c._count.posts,
        }))}
      />
    </div>
  );
}
