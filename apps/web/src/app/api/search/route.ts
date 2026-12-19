import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkLoginRateLimit, recordFailedLogin } from "@/lib/rate-limit";
import { searchPublishedPosts } from "@/lib/search";

const searchQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .min(2, "Search query must be at least 2 characters.")
    .max(80, "Search query must be 80 characters or fewer."),
});

export async function GET(req: NextRequest): Promise<NextResponse> {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rateKey = `search:${ip}`;
  const rate = checkLoginRateLimit(rateKey);

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many search requests. Please try again later." },
      { status: 429 }
    );
  }

  const parsed = searchQuerySchema.safeParse({
    q: req.nextUrl.searchParams.get("q") ?? "",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid search query." },
      { status: 400 }
    );
  }

  recordFailedLogin(rateKey);

  const results = await searchPublishedPosts(parsed.data.q, 8);

  return NextResponse.json(
    { results },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
      },
    }
  );
}
