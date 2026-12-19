import Link from "next/link";
import { prisma } from "@repo/db";
import { Plus } from "lucide-react";
import { requireAdminSession } from "@/lib/auth-guard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminProductsPage() {
  await requireAdminSession();

  const products = await prisma.product.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      _count: {
        select: { postProducts: true, affiliateLinks: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="text-sm text-muted-foreground">
            Manage researched or tested products.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/products/new">
            <Plus className="mr-1.5 h-4 w-4" />
            New Product
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Products ({products.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {products.length === 0 ? (
            <p className="text-sm text-muted-foreground">No products yet.</p>
          ) : (
            <div className="divide-y">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="font-medium hover:underline"
                    >
                      {product.brand} {product.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      /{product.slug} · {product.methodology} ·{" "}
                      {product._count.postProducts} post(s) ·{" "}
                      {product._count.affiliateLinks} link(s)
                    </p>
                  </div>
                  <Badge variant="outline">{product.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
