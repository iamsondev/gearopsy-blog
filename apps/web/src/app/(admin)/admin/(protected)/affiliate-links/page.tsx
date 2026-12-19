import { prisma } from "@repo/db";
import { requireAdminSession } from "@/lib/auth-guard";
import { AffiliateLinksManager } from "@/components/admin/affiliate-links-manager";

export default async function AdminAffiliateLinksPage() {
  await requireAdminSession();

  const [links, products, merchants] = await Promise.all([
    prisma.affiliateLink.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        product: { select: { name: true, brand: true } },
        merchant: { select: { name: true } },
      },
    }),
    prisma.product.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, brand: true },
    }),
    prisma.merchant.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Affiliate Links</h1>
        <p className="text-sm text-muted-foreground">
          Manage merchant links and verified prices. Links default to Disabled.
        </p>
      </div>
      <AffiliateLinksManager
        links={links.map((l) => ({
          id: l.id,
          label: l.label,
          url: l.url,
          price: l.price ? l.price.toString() : null,
          status: l.status,
          productName: `${l.product.brand} ${l.product.name}`,
          merchantName: l.merchant.name,
        }))}
        products={products.map((p) => ({
          id: p.id,
          name: `${p.brand} ${p.name}`,
        }))}
        merchants={merchants}
      />
    </div>
  );
}
