import { notFound } from "next/navigation";
import { prisma, type FaqItem } from "@repo/db";
import { requireAdminSession } from "@/lib/auth-guard";
import { PostForm } from "@/components/admin/post-form";

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  await requireAdminSession();
  const { id } = await params;

  const [post, categories, tags] = await Promise.all([
    prisma.post.findUnique({
      where: { id },
      include: { tags: { select: { id: true } } },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    prisma.tag.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    }),
  ]);

  if (!post) {
    notFound();
  }

  const faqList = Array.isArray(post.faq) ? (post.faq as unknown as FaqItem[]) : [];

  return (
    <PostForm
      mode="edit"
      postId={post.id}
      categories={categories}
      initialTags={tags}
      initialValues={{
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        content: post.content,
        coverImageUrl: post.coverImageUrl ?? "",
        coverImageAlt: post.coverImageAlt ?? "",
        ogImageUrl: post.ogImageUrl ?? "",
        featured: post.featured,
        status: post.status,
        type: post.type,
        keyTakeaway: post.keyTakeaway,
        faq: faqList,
        seoTitle: post.seoTitle ?? "",
        seoDescription: post.seoDescription ?? "",
        categoryId: post.categoryId,
        tagIds: post.tags.map((t) => t.id),
        publishedAt: post.publishedAt
          ? new Date(post.publishedAt.getTime() - post.publishedAt.getTimezoneOffset() * 60000)
              .toISOString()
              .slice(0, 16)
          : "",
      }}
    />
  );
}
