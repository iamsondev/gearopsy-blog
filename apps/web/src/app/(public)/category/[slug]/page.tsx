import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostStatus, prisma } from "@repo/db";
import { PaginationNav } from "@/components/public/pagination-nav";
import { PostCard } from "@/components/public/post-card";
import { getPostsByCategory } from "@/lib/posts";
import { getCanonicalUrl } from "@/lib/site";

export const revalidate = 3600;

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return prisma.category.findMany({ select: { slug: true } });
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Math.floor(Number(pageParam)) || 1);

  const category = await prisma.category.findUnique({
    where: { slug },
    select: {
      name: true,
      description: true,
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

  if (!category) return { title: "Category Not Found" };

  const baseDescription =
    category.description || `Articles in ${category.name} on Gearopsy.`;

  return {
    title: page > 1 ? `${category.name} — Page ${page}` : category.name,
    description: page > 1 ? `${baseDescription} (Page ${page})` : baseDescription,
    ...(category._count.posts === 0
      ? { robots: { index: false, follow: true } }
      : {}),
    alternates: {
      canonical: getCanonicalUrl(
        page > 1 ? `/category/${slug}?page=${page}` : `/category/${slug}`
      ),
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Math.floor(Number(pageParam)) || 1);

  const category = await prisma.category.findUnique({
    where: { slug },
    select: { name: true, description: true },
  });

  if (!category) {
    notFound();
  }

  const { posts, totalPages } = await getPostsByCategory(slug, page, 12);

  if (page > totalPages) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-10 space-y-2 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {category.name}
        </h1>
        {category.description && (
          <p className="max-w-2xl text-muted-foreground">
            {category.description}
          </p>
        )}
      </header>

      {posts.length === 0 ? (
        <p className="text-muted-foreground">
          No published articles in this category yet.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      <PaginationNav
        basePath={`/category/${slug}`}
        page={page}
        totalPages={totalPages}
      />
    </main>
  );
}
