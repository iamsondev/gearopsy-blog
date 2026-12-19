"use server";

import { revalidatePath } from "next/cache";
import { AffiliateLinkStatus, prisma } from "@repo/db";
import { requireAdminSession } from "@/lib/auth-guard";
import {
  affiliateLinkSchema,
  merchantSchema,
  productSchema,
  type AffiliateLinkFormValues,
  type MerchantFormValues,
  type ProductFormValues,
} from "@/lib/validations/product";
import type { ActionResult } from "./posts";

export async function createMerchantAction(
  values: MerchantFormValues
): Promise<ActionResult<{ id: string }>> {
  await requireAdminSession();
  const parsed = merchantSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid merchant data.",
    };
  }

  const existing = await prisma.merchant.findUnique({
    where: { slug: parsed.data.slug },
    select: { id: true },
  });
  if (existing) {
    return { success: false, error: "A merchant with this slug already exists." };
  }

  const created = await prisma.merchant.create({
    data: parsed.data,
    select: { id: true },
  });

  revalidatePath("/admin/merchants");
  revalidatePath("/admin/affiliate-links");
  return { success: true, data: { id: created.id } };
}

export async function updateMerchantAction(
  id: string,
  values: MerchantFormValues
): Promise<ActionResult> {
  await requireAdminSession();
  const parsed = merchantSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid merchant data.",
    };
  }

  const conflict = await prisma.merchant.findFirst({
    where: { slug: parsed.data.slug, NOT: { id } },
    select: { id: true },
  });
  if (conflict) {
    return { success: false, error: "Another merchant already uses this slug." };
  }

  await prisma.merchant.update({
    where: { id },
    data: parsed.data,
  });

  revalidatePath("/admin/merchants");
  revalidatePath("/admin/affiliate-links");
  return { success: true };
}

export async function deleteMerchantAction(id: string): Promise<ActionResult> {
  await requireAdminSession();

  const linkCount = await prisma.affiliateLink.count({
    where: { merchantId: id },
  });
  if (linkCount > 0) {
    return {
      success: false,
      error: `Cannot delete merchant: ${linkCount} affiliate link(s) reference it.`,
    };
  }

  await prisma.merchant.delete({ where: { id } });
  revalidatePath("/admin/merchants");
  return { success: true };
}

export async function createProductAction(
  values: ProductFormValues
): Promise<ActionResult<{ id: string }>> {
  await requireAdminSession();
  const parsed = productSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid product data.",
    };
  }

  const data = parsed.data;
  const existing = await prisma.product.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });
  if (existing) {
    return { success: false, error: "A product with this slug already exists." };
  }

  const created = await prisma.product.create({
    data: {
      name: data.name,
      slug: data.slug,
      brand: data.brand,
      imageUrl: data.imageUrl || null,
      imageAlt: data.imageAlt || null,
      summary: data.summary,
      verdict: data.verdict || null,
      specs: data.specs ?? undefined,
      pros: data.pros,
      cons: data.cons,
      bestFor: data.bestFor || null,
      methodology: data.methodology,
      lastVerifiedAt: data.lastVerifiedAt ? new Date(data.lastVerifiedAt) : null,
      status: data.status,
    },
    select: { id: true },
  });

  revalidatePath("/admin/products");
  revalidatePath("/admin/affiliate-links");
  return { success: true, data: { id: created.id } };
}

export async function updateProductAction(
  id: string,
  values: ProductFormValues
): Promise<ActionResult> {
  await requireAdminSession();
  const parsed = productSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid product data.",
    };
  }

  const data = parsed.data;
  const conflict = await prisma.product.findFirst({
    where: { slug: data.slug, NOT: { id } },
    select: { id: true },
  });
  if (conflict) {
    return { success: false, error: "Another product already uses this slug." };
  }

  await prisma.product.update({
    where: { id },
    data: {
      name: data.name,
      slug: data.slug,
      brand: data.brand,
      imageUrl: data.imageUrl || null,
      imageAlt: data.imageAlt || null,
      summary: data.summary,
      verdict: data.verdict || null,
      specs: data.specs ?? undefined,
      pros: data.pros,
      cons: data.cons,
      bestFor: data.bestFor || null,
      methodology: data.methodology,
      lastVerifiedAt: data.lastVerifiedAt ? new Date(data.lastVerifiedAt) : null,
      status: data.status,
    },
  });

  revalidatePath("/admin/products");
  revalidatePath("/admin/affiliate-links");
  return { success: true };
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  await requireAdminSession();

  const [postCount, comparisonCount] = await Promise.all([
    prisma.postProduct.count({ where: { productId: id } }),
    prisma.comparisonItem.count({ where: { productId: id } }),
  ]);

  if (postCount > 0 || comparisonCount > 0) {
    return {
      success: false,
      error: `Cannot delete product: it is used by ${postCount} post(s) and ${comparisonCount} comparison(s).`,
    };
  }

  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/products");
  return { success: true };
}

export async function createAffiliateLinkAction(
  values: AffiliateLinkFormValues
): Promise<ActionResult<{ id: string }>> {
  await requireAdminSession();
  const parsed = affiliateLinkSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid affiliate link data.",
    };
  }

  const data = parsed.data;
  const created = await prisma.affiliateLink.create({
    data: {
      productId: data.productId,
      merchantId: data.merchantId,
      url: data.url,
      label: data.label,
      price: data.price ?? null,
      priceVerifiedAt: data.priceVerifiedAt
        ? new Date(data.priceVerifiedAt)
        : null,
      status: data.status,
    },
    select: { id: true },
  });

  revalidatePath("/admin/affiliate-links");
  return { success: true, data: { id: created.id } };
}

export async function updateAffiliateLinkAction(
  id: string,
  values: AffiliateLinkFormValues
): Promise<ActionResult> {
  await requireAdminSession();
  const parsed = affiliateLinkSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid affiliate link data.",
    };
  }

  const data = parsed.data;
  await prisma.affiliateLink.update({
    where: { id },
    data: {
      productId: data.productId,
      merchantId: data.merchantId,
      url: data.url,
      label: data.label,
      price: data.price ?? null,
      priceVerifiedAt: data.priceVerifiedAt
        ? new Date(data.priceVerifiedAt)
        : null,
      status: data.status,
    },
  });

  revalidatePath("/admin/affiliate-links");
  return { success: true };
}

export async function deleteAffiliateLinkAction(
  id: string
): Promise<ActionResult> {
  await requireAdminSession();
  await prisma.affiliateLink.delete({ where: { id } });
  revalidatePath("/admin/affiliate-links");
  return { success: true };
}

export async function checkAffiliateLinkAction(
  id: string
): Promise<ActionResult<{ status: AffiliateLinkStatus }>> {
  await requireAdminSession();

  const link = await prisma.affiliateLink.findUnique({
    where: { id },
    select: { id: true, url: true },
  });

  if (!link) {
    return { success: false, error: "Affiliate link not found." };
  }

  let nextStatus: AffiliateLinkStatus = AffiliateLinkStatus.BROKEN;
  try {
    const res = await fetch(link.url, {
      method: "HEAD",
      signal: AbortSignal.timeout(5000),
      redirect: "follow",
    });
    if (res.ok) {
      nextStatus = AffiliateLinkStatus.ACTIVE;
    }
  } catch {
    nextStatus = AffiliateLinkStatus.BROKEN;
  }

  await prisma.affiliateLink.update({
    where: { id: link.id },
    data: {
      status: nextStatus,
      lastCheckedAt: new Date(),
    },
  });

  revalidatePath("/admin/affiliate-links");
  return { success: true, data: { status: nextStatus } };
}
