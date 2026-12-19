import Link from "next/link";
import { PostStatus, prisma } from "@repo/db";
import { requireAdminSession } from "@/lib/auth-guard";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function AdminDashboardPage() {
  await requireAdminSession();

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [totalPosts, publishedPosts, draftPosts, recentPosts, clickCounts, links] =
    await Promise.all([
      prisma.post.count(),
      prisma.post.count({ where: { status: PostStatus.PUBLISHED } }),
      prisma.post.count({ where: { status: PostStatus.DRAFT } }),
      prisma.post.findMany({
        orderBy: { updatedAt: "desc" },
        take: 5,
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
          updatedAt: true,
          category: {
            select: { name: true },
          },
        },
      }),
      prisma.affiliateClick.groupBy({
        by: ["linkId"],
        where: { createdAt: { gte: thirtyDaysAgo } },
        _count: { id: true },
        orderBy: { _count: { id: "desc" } },
        take: 10,
      }),
      prisma.affiliateLink.findMany({
        select: {
          id: true,
          label: true,
          product: { select: { brand: true, name: true } },
          merchant: { select: { name: true } },
        },
      }),
    ]);

  const linkMap = new Map(links.map((l) => [l.id, l]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Overview of your Gearopsy content.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Posts</CardDescription>
            <CardTitle className="text-3xl">{totalPosts}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Published</CardDescription>
            <CardTitle className="text-3xl">{publishedPosts}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Drafts</CardDescription>
            <CardTitle className="text-3xl">{draftPosts}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recently Edited Posts</CardTitle>
          <CardDescription>
            The 5 most recently updated articles.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recentPosts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No posts yet.</p>
          ) : (
            <div className="divide-y">
              {recentPosts.map((post) => (
                <div
                  key={post.id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/admin/posts/${post.id}`}
                      className="block truncate font-medium hover:underline"
                    >
                      {post.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {post.category.name} · Updated{" "}
                      {post.updatedAt.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <Badge
                    variant={
                      post.status === PostStatus.PUBLISHED
                        ? "default"
                        : "secondary"
                    }
                  >
                    {post.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Affiliate Clicks (Last 30 Days)</CardTitle>
          <CardDescription>
            Anonymous click counts per affiliate link.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {clickCounts.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No clicks recorded in the last 30 days.
            </p>
          ) : (
            <div className="divide-y">
              {clickCounts.map((row) => {
                const link = linkMap.get(row.linkId);
                return (
                  <div
                    key={row.linkId}
                    className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0 text-sm"
                  >
                    <span className="truncate">
                      {link
                        ? `${link.product.brand} ${link.product.name} (${link.merchant.name})`
                        : row.linkId}
                    </span>
                    <Badge variant="secondary">{row._count.id} clicks</Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
