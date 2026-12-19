import { prisma } from "@repo/db";
import { requireAdminSession } from "@/lib/auth-guard";
import { MerchantsManager } from "@/components/admin/merchants-manager";

export default async function AdminMerchantsPage() {
  await requireAdminSession();

  const merchants = await prisma.merchant.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { links: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Merchants</h1>
        <p className="text-sm text-muted-foreground">
          Manage retailers and merchants for affiliate links.
        </p>
      </div>
      <MerchantsManager
        items={merchants.map((m) => ({
          id: m.id,
          name: m.name,
          slug: m.slug,
          domain: m.domain,
          status: m.status,
          linkCount: m._count.links,
        }))}
      />
    </div>
  );
}
