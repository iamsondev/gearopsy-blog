import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostStatus, prisma } from "@repo/db";
import { PaginationNav } from "@/components/public/pagination-nav";
import { PostCard } from "@/components/public/post-card";
import { getPostsByTag } from "@/lib/posts";
import { getCanonicalUrl } from "@/lib/site";

export const revalidate = 3600;

interface TagPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return prisma.tag.findMany({ select: { slug: true } });
}

export async function generateMetadata({
  params,
  searchParams,
}: TagPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Math.floor(Number(pageParam)) || 1);

  const tag = await prisma.tag.findUnique({
    where: { slug },
    select: {
      name: true,
      _count: {
        select: {
          posts: {
            where: {
              status: PostStatus.PUBLISHED,
              publishedAt: { lte: new Date() },
            },
          },
        },
      },
    },
  });

  if (!tag) return { title: "Tag Not Found" };

  const baseDescription = `Research-based articles tagged with ${tag.name} on Gearopsy.`;

  return {
    title: page > 1 ? `${tag.name} Guides — Page ${page}` : `${tag.name} Guides`,
    description: page > 1 ? `${baseDescription} (Page ${page})` : baseDescription,
    ...(tag._count.posts < 3
      ? { robots: { index: false, follow: true } }
      : {}),
    alternates: {
      canonical: getCanonicalUrl(
        page > 1 ? `/tag/${slug}?page=${page}` : `/tag/${slug}`
      ),
    },
  };
}

export default async function TagPage({ params, searchParams }: TagPageProps) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Math.floor(Number(pageParam)) || 1);

  const tag = await prisma.tag.findUnique({
    where: { slug },
    select: { name: true },
  });

  if (!tag) {
    notFound();
  }

  const { posts, totalPages } = await getPostsByTag(slug, page, 12);

  if (page > totalPages) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-10 space-y-2 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          #{tag.name}
        </h1>
        <p className="text-muted-foreground">
          Articles tagged with {tag.name}.
        </p>
      </header>

      {posts.length === 0 ? (
        <p className="text-muted-foreground">
          No published articles with this tag yet.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      <PaginationNav
        basePath={`/tag/${slug}`}
        page={page}
        totalPages={totalPages}
      />
    </main>
  );
}
