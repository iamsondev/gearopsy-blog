import { NextRequest, NextResponse } from "next/server";
import { AffiliateLinkStatus, prisma } from "@repo/db";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  if (process.env.AFFILIATE_ENABLED !== "true") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { id } = await context.params;
  const link = await prisma.affiliateLink.findUnique({
    where: { id },
    select: {
      id: true,
      url: true,
      status: true,
    },
  });

  if (
    !link ||
    link.status !== AffiliateLinkStatus.ACTIVE ||
    !link.url.startsWith("https://")
  ) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const rawPostId = req.nextUrl.searchParams.get("postId")?.trim() || null;

  await prisma.affiliateClick.create({
    data: {
      linkId: link.id,
      postId: rawPostId,
    },
  });

  return NextResponse.redirect(link.url, 302);
}
