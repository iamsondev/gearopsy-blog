import { notFound } from "next/navigation";
import { prisma } from "@repo/db";
import { requireAdminSession } from "@/lib/auth-guard";
import { ProductForm } from "@/components/admin/product-form";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminSession();
  const { id } = await params;

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    notFound();
  }

  return (
    <ProductForm
      mode="edit"
      productId={product.id}
      initialValues={{
        name: product.name,
        slug: product.slug,
        brand: product.brand,
        imageUrl: product.imageUrl ?? "",
        imageAlt: product.imageAlt ?? "",
        summary: product.summary,
        verdict: product.verdict ?? "",
        pros: product.pros,
        cons: product.cons,
        bestFor: product.bestFor ?? "",
        methodology: product.methodology,
        lastVerifiedAt: product.lastVerifiedAt
          ? product.lastVerifiedAt.toISOString().slice(0, 10)
          : "",
        status: product.status,
      }}
    />
  );
}
