import { prisma, SubscriberStatus } from "@repo/db";
import { Download } from "lucide-react";
import { requireAdminSession } from "@/lib/auth-guard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminSubscribersPage() {
  await requireAdminSession();

  const subscribers = await prisma.newsletterSubscriber.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      status: true,
      createdAt: true,
    },
  });

  const activeCount = subscribers.filter(
    (s) => s.status === SubscriberStatus.ACTIVE
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Subscribers</h1>
          <p className="text-sm text-muted-foreground">
            {activeCount} active · {subscribers.length} total
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <a href="/api/admin/subscribers/export" download>
            <Download className="mr-1.5 h-4 w-4" />
            Export CSV
          </a>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Subscriber List</CardTitle>
        </CardHeader>
        <CardContent>
          {subscribers.length === 0 ? (
            <p className="text-sm text-muted-foreground">No subscribers yet.</p>
          ) : (
            <div className="divide-y">
              {subscribers.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0 text-sm"
                >
                  <div>
                    <p className="font-medium">{sub.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Joined{" "}
                      {sub.createdAt.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <Badge
                    variant={
                      sub.status === SubscriberStatus.ACTIVE
                        ? "default"
                        : "secondary"
                    }
                  >
                    {sub.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
