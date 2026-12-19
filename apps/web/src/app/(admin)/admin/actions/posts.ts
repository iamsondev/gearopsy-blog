"use server";

import { revalidatePath } from "next/cache";
import { PostStatus, prisma } from "@repo/db";
import { requireAdminSession } from "@/lib/auth-guard";
import { calculateReadingTime } from "@/lib/slug";
import { postFormSchema, type PostFormValues } from "@/lib/validations/post";

export interface ActionResult<T = undefined> {
  success: boolean;
  error?: string;
  data?: T;
}

function revalidateBlogPaths(
  postSlug?: string,
  categorySlug?: string,
  tagSlugs: string[] = []
): void {
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
  revalidatePath("/admin/posts");
  if (postSlug) revalidatePath(`/blog/${postSlug}`);
  if (categorySlug) revalidatePath(`/category/${categorySlug}`);
  for (const tagSlug of tagSlugs) {
    revalidatePath(`/tag/${tagSlug}`);
  }
}

export async function createPostAction(
  values: PostFormValues
): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdminSession();
  const parsed = postFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid post data.",
    };
  }

  const data = parsed.data;
  const existing = await prisma.post.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });
  if (existing) {
    return { success: false, error: "A post with this slug already exists." };
  }

  const authorId = session.user?.id;
  if (!authorId) {
    return { success: false, error: "Author session missing." };
  }

  const publishedAt =
    data.status === PostStatus.PUBLISHED
      ? data.publishedAt
        ? new Date(data.publishedAt)
        : new Date()
      : data.publishedAt
        ? new Date(data.publishedAt)
        : null;

  const created = await prisma.post.create({
    data: {
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt,
      content: data.content,
      coverImageUrl: data.coverImageUrl || null,
      coverImageAlt: data.coverImageAlt || null,
      ogImageUrl: data.ogImageUrl || null,
      featured: data.featured,
      status: data.status,
      type: data.type,
      keyTakeaway: data.keyTakeaway,
      faq: data.faq,
      seoTitle: data.seoTitle || null,
      seoDescription: data.seoDescription || null,
      publishedAt,
      readingTime: calculateReadingTime(data.content),
      categoryId: data.categoryId,
      authorId,
      tags: {
        connect: data.tagIds.map((id) => ({ id })),
      },
    },
    select: {
      id: true,
      slug: true,
      category: { select: { slug: true } },
      tags: { select: { slug: true } },
    },
  });

  revalidateBlogPaths(
    created.slug,
    created.category.slug,
    created.tags.map((t) => t.slug)
  );

  return { success: true, data: { id: created.id } };
}

export async function updatePostAction(
  id: string,
  values: PostFormValues
): Promise<ActionResult<{ id: string }>> {
  await requireAdminSession();
  const parsed = postFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid post data.",
    };
  }

  const data = parsed.data;
  const conflict = await prisma.post.findFirst({
    where: { slug: data.slug, NOT: { id } },
    select: { id: true },
  });
  if (conflict) {
    return { success: false, error: "Another post already uses this slug." };
  }

  const publishedAt =
    data.status === PostStatus.PUBLISHED
      ? data.publishedAt
        ? new Date(data.publishedAt)
        : new Date()
      : data.publishedAt
        ? new Date(data.publishedAt)
        : null;

  const updated = await prisma.post.update({
    where: { id },
    data: {
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt,
      content: data.content,
      coverImageUrl: data.coverImageUrl || null,
      coverImageAlt: data.coverImageAlt || null,
      ogImageUrl: data.ogImageUrl || null,
      featured: data.featured,
      status: data.status,
      type: data.type,
      keyTakeaway: data.keyTakeaway,
      faq: data.faq,
      seoTitle: data.seoTitle || null,
      seoDescription: data.seoDescription || null,
      publishedAt,
      readingTime: calculateReadingTime(data.content),
      categoryId: data.categoryId,
      tags: {
        set: data.tagIds.map((tagId) => ({ id: tagId })),
      },
    },
    select: {
      id: true,
      slug: true,
      category: { select: { slug: true } },
      tags: { select: { slug: true } },
    },
  });

  revalidateBlogPaths(
    updated.slug,
    updated.category.slug,
    updated.tags.map((t) => t.slug)
  );

  return { success: true, data: { id: updated.id } };
}

export async function deletePostAction(id: string): Promise<ActionResult> {
  await requireAdminSession();

  const existing = await prisma.post.findUnique({
    where: { id },
    select: {
      slug: true,
      category: { select: { slug: true } },
      tags: { select: { slug: true } },
    },
  });

  if (!existing) {
    return { success: false, error: "Post not found." };
  }

  await prisma.post.delete({ where: { id } });

  revalidateBlogPaths(
    existing.slug,
    existing.category.slug,
    existing.tags.map((t) => t.slug)
  );

  return { success: true };
}

export async function duplicatePostAction(
  id: string
): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdminSession();
  const original = await prisma.post.findUnique({
    where: { id },
    include: { tags: { select: { id: true } } },
  });

  if (!original) {
    return { success: false, error: "Post not found." };
  }

  const authorId = session.user?.id || original.authorId;
  const copySlug = `${original.slug}-copy-${Date.now().toString(36)}`;

  const duplicated = await prisma.post.create({
    data: {
      title: `${original.title} (Copy)`,
      slug: copySlug,
      excerpt: original.excerpt,
      content: original.content,
      coverImageUrl: original.coverImageUrl,
      coverImageAlt: original.coverImageAlt,
      status: PostStatus.DRAFT,
      type: original.type,
      keyTakeaway: original.keyTakeaway,
      faq: original.faq ?? [],
      seoTitle: original.seoTitle,
      seoDescription: original.seoDescription,
      publishedAt: null,
      readingTime: original.readingTime,
      categoryId: original.categoryId,
      authorId,
      tags: {
        connect: original.tags.map((t) => ({ id: t.id })),
      },
    },
    select: { id: true },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/posts");

  return { success: true, data: { id: duplicated.id } };
}

export async function togglePublishPostAction(
  id: string
): Promise<ActionResult<{ status: PostStatus }>> {
  await requireAdminSession();

  const existing = await prisma.post.findUnique({
    where: { id },
    select: {
      status: true,
      slug: true,
      publishedAt: true,
      category: { select: { slug: true } },
      tags: { select: { slug: true } },
    },
  });

  if (!existing) {
    return { success: false, error: "Post not found." };
  }

  const nextStatus =
    existing.status === PostStatus.PUBLISHED
      ? PostStatus.DRAFT
      : PostStatus.PUBLISHED;

  await prisma.post.update({
    where: { id },
    data: {
      status: nextStatus,
      publishedAt:
        nextStatus === PostStatus.PUBLISHED
          ? existing.publishedAt ?? new Date()
          : existing.publishedAt,
    },
  });

  revalidateBlogPaths(
    existing.slug,
    existing.category.slug,
    existing.tags.map((t) => t.slug)
  );

  return { success: true, data: { status: nextStatus } };
}

export async function markPostReviewedAction(
  id: string
): Promise<ActionResult> {
  await requireAdminSession();

  const existing = await prisma.post.findUnique({
    where: { id },
    select: {
      slug: true,
      category: { select: { slug: true } },
      tags: { select: { slug: true } },
    },
  });

  if (!existing) {
    return { success: false, error: "Post not found." };
  }

  await prisma.post.update({
    where: { id },
    data: { lastReviewedAt: new Date() },
  });

  revalidateBlogPaths(
    existing.slug,
    existing.category.slug,
    existing.tags.map((t) => t.slug)
  );

  return { success: true };
}
