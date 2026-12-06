import { revalidatePath } from "next/cache";
import { prisma } from "@repo/db";
import { requireAdminSession } from "@/lib/auth-guard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminMessagesPage() {
  await requireAdminSession();

  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });

  async function markAsRead(formData: FormData): Promise<void> {
    "use server";
    await requireAdminSession();
    const id = formData.get("id");
    if (typeof id !== "string" || !id) return;

    await prisma.contactMessage.update({
      where: { id },
      data: { read: true },
    });
    revalidatePath("/admin/messages");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
        <p className="text-sm text-muted-foreground">
          Contact form submissions ({messages.filter((m) => !m.read).length}{" "}
          unread).
        </p>
      </div>

      {messages.length === 0 ? (
        <p className="text-sm text-muted-foreground">No messages yet.</p>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <Card key={msg.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
                <div>
                  <CardTitle className="text-base">{msg.name}</CardTitle>
                  <p className="text-xs text-muted-foreground">
                    {msg.email} ·{" "}
                    {msg.createdAt.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={msg.read ? "secondary" : "default"}>
                    {msg.read ? "Read" : "Unread"}
                  </Badge>
                  {!msg.read && (
                    <form action={markAsRead}>
                      <input type="hidden" name="id" value={msg.id} />
                      <Button type="submit" variant="outline" size="sm">
                        Mark as read
                      </Button>
                    </form>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm">{msg.message}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
