import type { Metadata } from "next";
import Link from "next/link";
import { SearchBox } from "@/components/public/search-box";
import { Badge } from "@/components/ui/badge";
import { searchPublishedPosts } from "@/lib/search";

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
            className="rounded bg-accent px-0.5 text-accent-foreground"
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
  const results = query.length >= 2 ? await searchPublishedPosts(query, 20) : [];

  return (
    <main className="mx-auto max-w-3xl space-y-8 px-4 py-12 sm:px-6">
      <header className="space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">Search</h1>
        <SearchBox
          defaultValue={query}
          placeholder="Search guides, chargers, Matter, Qi2..."
        />
      </header>

      {query.length < 2 ? (
        <p className="text-sm text-muted-foreground">
          Enter at least 2 characters above to search published guides.
        </p>
      ) : results.length === 0 ? (
        <div className="rounded-lg border p-6 text-center">
          <p className="font-medium">No results for &ldquo;{query}&rdquo;</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a broader term or{" "}
            <Link href="/blog" className="text-primary underline">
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
                    className="hover:text-primary"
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
