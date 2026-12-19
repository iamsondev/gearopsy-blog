import { NextResponse } from "next/server";
import { prisma } from "@repo/db";
import { getAdminApiSession } from "@/lib/auth-guard";

export async function GET(): Promise<NextResponse> {
  const session = await getAdminApiSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const subscribers = await prisma.newsletterSubscriber.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      email: true,
      status: true,
      createdAt: true,
    },
  });

  const rows = [
    "email,status,createdAt",
    ...subscribers.map(
      (s) => `${s.email},${s.status},${s.createdAt.toISOString()}`
    ),
  ];

  return new NextResponse(rows.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="gearopsy-subscribers.csv"',
    },
  });
}
