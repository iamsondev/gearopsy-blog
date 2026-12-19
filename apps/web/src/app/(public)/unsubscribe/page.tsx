import type { Metadata } from "next";
import Link from "next/link";
import { prisma, SubscriberStatus } from "@repo/db";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Unsubscribe",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  let statusMessage = "Invalid or missing unsubscribe link.";

  if (token) {
    const subscriber = await prisma.newsletterSubscriber.findUnique({
      where: { unsubscribeToken: token },
      select: { id: true },
    });

    if (subscriber) {
      await prisma.newsletterSubscriber.update({
        where: { id: subscriber.id },
        data: { status: SubscriberStatus.UNSUBSCRIBED },
      });
      statusMessage = "You have been unsubscribed from Gearopsy updates.";
    }
  }

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 text-center">
      <h1 className="text-2xl font-bold tracking-tight">Newsletter</h1>
      <p className="mt-3 text-sm text-muted-foreground">{statusMessage}</p>
      <Button asChild variant="outline" className="mt-6">
        <Link href="/">Back to Home</Link>
      </Button>
    </main>
  );
}
