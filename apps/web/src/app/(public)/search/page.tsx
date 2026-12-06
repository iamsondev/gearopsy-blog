import type { Metadata } from "next";
import Link from "next/link";
import { PostStatus, prisma } from "@repo/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const metadata: Metadata = {
  title: "Search",
  robots: {
    index: false,
    follow: false,
  },
};

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));

  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark
            key={i}
            className="rounded bg-blue-100 px-0.5 text-slate-900 dark:bg-blue-900/50 dark:text-slate-50"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q: rawQuery } = await searchParams;
  const query = rawQuery?.trim() || "";

  const results = query
    ? await prisma.post.findMany({
        where: {
          status: PostStatus.PUBLISHED,
          publishedAt: { lte: new Date() },
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { excerpt: { contains: query, mode: "insensitive" } },
            { content: { contains: query, mode: "insensitive" } },
          ],
        },
        orderBy: { publishedAt: "desc" },
        take: 20,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          readingTime: true,
          category: { select: { name: true, slug: true } },
        },
      })
    : [];

  return (
    <main className="mx-auto max-w-3xl space-y-8 px-4 py-12 sm:px-6">
      <header className="space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">Search</h1>
        <form method="GET" action="/search" className="flex gap-2">
          <Input
            name="q"
            defaultValue={query}
            placeholder="Search guides, chargers, Matter, Qi2..."
            aria-label="Search articles"
          />
          <Button type="submit">Search</Button>
        </form>
      </header>

      {!query ? (
        <p className="text-sm text-muted-foreground">
          Enter a keyword above to search published guides.
        </p>
      ) : results.length === 0 ? (
        <div className="rounded-lg border p-6 text-center">
          <p className="font-medium">No results for &ldquo;{query}&rdquo;</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a broader term or{" "}
            <Link href="/blog" className="text-blue-600 underline">
              browse all articles
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {results.length} result{results.length === 1 ? "" : "s"} for &ldquo;
            {query}&rdquo;
          </p>
          <div className="divide-y rounded-lg border">
            {results.map((post) => (
              <article key={post.id} className="space-y-2 p-4">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{post.category.name}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {post.readingTime} min read
                  </span>
                </div>
                <h2 className="text-lg font-semibold">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    <HighlightedText text={post.title} query={query} />
                  </Link>
                </h2>
                <p className="text-sm text-muted-foreground">
                  <HighlightedText text={post.excerpt} query={query} />
                </p>
              </article>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
