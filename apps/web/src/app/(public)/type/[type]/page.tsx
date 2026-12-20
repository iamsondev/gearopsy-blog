import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostType } from "@repo/db";
import { PaginationNav } from "@/components/public/pagination-nav";
import { PostCard } from "@/components/public/post-card";
import { getPostsByType } from "@/lib/posts";
import { getCanonicalUrl } from "@/lib/site";

export const revalidate = 3600;

const TYPE_MAP: Record<string, { enumValue: PostType; label: string; description: string }> = {
  "buying-guide": {
    enumValue: PostType.BUYING_GUIDE,
    label: "Buying Guides",
    description: "Research-backed buying guides to help you pick the right gear.",
  },
  comparison: {
    enumValue: PostType.COMPARISON,
    label: "Comparisons",
    description: "Side-by-side spec comparisons and decision rules.",
  },
  analysis: {
    enumValue: PostType.ANALYSIS,
    label: "Research-Based Analysis",
    description: "Deep dives into product specs, standards, and trade-offs.",
  },
  explainer: {
    enumValue: PostType.EXPLAINER,
    label: "Explainers",
    description: "Clear explanations of smart home and charging standards.",
  },
};

interface TypePageProps {
  params: Promise<{ type: string }>;
  searchParams: Promise<{ page?: string }>;
}

export function generateStaticParams(): { type: string }[] {
  return Object.keys(TYPE_MAP).map((type) => ({ type }));
}

export async function generateMetadata({
  params,
  searchParams,
}: TypePageProps): Promise<Metadata> {
  const { type } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Math.floor(Number(pageParam)) || 1);

  const info = TYPE_MAP[type];
  if (!info) return { title: "Not Found" };

  return {
    title: page > 1 ? `${info.label} — Page ${page}` : info.label,
    description:
      page > 1 ? `${info.description} (Page ${page})` : info.description,
    alternates: {
      canonical: getCanonicalUrl(
        page > 1 ? `/type/${type}?page=${page}` : `/type/${type}`
      ),
    },
  };
}

export default async function TypePage({ params, searchParams }: TypePageProps) {
  const { type } = await params;
  const info = TYPE_MAP[type];
  if (!info) {
    notFound();
  }

  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Math.floor(Number(pageParam)) || 1);
  const { posts, totalPages } = await getPostsByType(info.enumValue, page, 12);

  if (page > totalPages) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-10 space-y-2 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {info.label}
        </h1>
        <p className="text-muted-foreground">{info.description}</p>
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

      <PaginationNav
        basePath={`/type/${type}`}
        page={page}
        totalPages={totalPages}
      />
    </main>
  );
}
