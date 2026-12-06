"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@repo/db";
import { requireAdminSession } from "@/lib/auth-guard";
import { taxonomySchema, type TaxonomyFormValues } from "@/lib/validations/post";
import type { ActionResult } from "./posts";

export async function createCategoryAction(
  values: TaxonomyFormValues
): Promise<ActionResult<{ id: string }>> {
  await requireAdminSession();
  const parsed = taxonomySchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid category.",
    };
  }

  const existing = await prisma.category.findUnique({
    where: { slug: parsed.data.slug },
    select: { id: true },
  });
  if (existing) {
    return { success: false, error: "Category slug already exists." };
  }

  const created = await prisma.category.create({
    data: {
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description || null,
    },
    select: { id: true },
  });

  revalidatePath("/admin/categories");
  revalidatePath("/admin/posts");
  revalidatePath("/sitemap.xml");
  return { success: true, data: { id: created.id } };
}

export async function updateCategoryAction(
  id: string,
  values: TaxonomyFormValues
): Promise<ActionResult> {
  await requireAdminSession();
  const parsed = taxonomySchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid category.",
    };
  }

  const conflict = await prisma.category.findFirst({
    where: { slug: parsed.data.slug, NOT: { id } },
    select: { id: true },
  });
  if (conflict) {
    return { success: false, error: "Category slug already exists." };
  }

  await prisma.category.update({
    where: { id },
    data: {
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description || null,
    },
  });

  revalidatePath("/admin/categories");
  revalidatePath(`/category/${parsed.data.slug}`);
  revalidatePath("/sitemap.xml");
  return { success: true };
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  await requireAdminSession();

  const postCount = await prisma.post.count({ where: { categoryId: id } });
  if (postCount > 0) {
    return {
      success: false,
      error: `Cannot delete category: ${postCount} post(s) are assigned to it.`,
    };
  }

  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
  revalidatePath("/sitemap.xml");
  return { success: true };
}

export async function createTagAction(
  values: TaxonomyFormValues
): Promise<ActionResult<{ id: string; name: string; slug: string }>> {
  await requireAdminSession();
  const parsed = taxonomySchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid tag.",
    };
  }

  const existing = await prisma.tag.findUnique({
    where: { slug: parsed.data.slug },
    select: { id: true },
  });
  if (existing) {
    return { success: false, error: "Tag slug already exists." };
  }

  const created = await prisma.tag.create({
    data: {
      name: parsed.data.name,
      slug: parsed.data.slug,
    },
    select: { id: true, name: true, slug: true },
  });

  revalidatePath("/admin/tags");
  revalidatePath("/admin/posts");
  revalidatePath("/sitemap.xml");
  return { success: true, data: created };
}

export async function updateTagAction(
  id: string,
  values: TaxonomyFormValues
): Promise<ActionResult> {
  await requireAdminSession();
  const parsed = taxonomySchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid tag.",
    };
  }

  const conflict = await prisma.tag.findFirst({
    where: { slug: parsed.data.slug, NOT: { id } },
    select: { id: true },
  });
  if (conflict) {
    return { success: false, error: "Tag slug already exists." };
  }

  await prisma.tag.update({
    where: { id },
    data: {
      name: parsed.data.name,
      slug: parsed.data.slug,
    },
  });

  revalidatePath("/admin/tags");
  revalidatePath(`/tag/${parsed.data.slug}`);
  revalidatePath("/sitemap.xml");
  return { success: true };
}

export async function deleteTagAction(id: string): Promise<ActionResult> {
  await requireAdminSession();

  const postCount = await prisma.post.count({
    where: { tags: { some: { id } } },
  });
  if (postCount > 0) {
    return {
      success: false,
      error: `Cannot delete tag: ${postCount} post(s) use this tag.`,
    };
  }

  await prisma.tag.delete({ where: { id } });
  revalidatePath("/admin/tags");
  revalidatePath("/sitemap.xml");
  return { success: true };
}
