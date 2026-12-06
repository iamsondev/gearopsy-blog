import type { Metadata } from "next";
import { PaginationNav } from "@/components/public/pagination-nav";
import { PostCard } from "@/components/public/post-card";
import { getPublishedPosts } from "@/lib/posts";
import { getCanonicalUrl } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "All Articles",
  description:
    "Browse all research-based buying guides, comparisons, and tech explainers on Gearopsy.",
  alternates: {
    canonical: getCanonicalUrl("/blog"),
  },
};

interface BlogIndexPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function BlogIndexPage({
  searchParams,
}: BlogIndexPageProps) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { posts, totalPages } = await getPublishedPosts(page, 12);

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-10 space-y-2 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          All Articles
        </h1>
        <p className="text-muted-foreground">
          Research-based buying guides, comparisons, and explainers.
        </p>
      </header>

      {posts.length === 0 ? (
        <p className="text-muted-foreground">No published articles yet.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      <PaginationNav basePath="/blog" page={page} totalPages={totalPages} />
    </main>
  );
}
