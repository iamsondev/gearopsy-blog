import { prisma } from "@repo/db";
import { requireAdminSession } from "@/lib/auth-guard";
import { PostForm } from "@/components/admin/post-form";

export default async function NewPostPage() {
  await requireAdminSession();

  const [categories, tags] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    prisma.tag.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    }),
  ]);

  return (
    <PostForm mode="create" categories={categories} initialTags={tags} />
  );
}
