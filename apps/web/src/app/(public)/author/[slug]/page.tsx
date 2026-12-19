import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostStatus, prisma } from "@repo/db";
import { JsonLd } from "@/components/json-ld";
import { PostCard } from "@/components/public/post-card";
import type { PublicPost } from "@/lib/posts";
import { getCanonicalUrl } from "@/lib/site";

export const revalidate = 3600;

interface AuthorPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const authors = await prisma.author.findMany({
    where: { slug: { not: null } },
    select: { slug: true },
  });
  return authors
    .filter((a): a is { slug: string } => Boolean(a.slug))
    .map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: AuthorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const author = await prisma.author.findUnique({
    where: { slug },
    select: { name: true, bio: true },
  });

  if (!author) return { title: "Author Not Found" };

  return {
    title: author.name,
    description: author.bio || `Articles by ${author.name} on Gearopsy.`,
    alternates: { canonical: getCanonicalUrl(`/author/${slug}`) },
  };
}

export default async function AuthorPage({ params }: AuthorPageProps) {
  const { slug } = await params;
  const author = await prisma.author.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      role: true,
      bio: true,
      avatarUrl: true,
      posts: {
        where: {
          status: PostStatus.PUBLISHED,
          publishedAt: { lte: new Date() },
        },
        orderBy: { publishedAt: "desc" },
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          coverImageUrl: true,
          coverImageAlt: true,
          status: true,
          type: true,
          featured: true,
          keyTakeaway: true,
          seoTitle: true,
          seoDescription: true,
          publishedAt: true,
          lastReviewedAt: true,
          createdAt: true,
          updatedAt: true,
          readingTime: true,
          categoryId: true,
          authorId: true,
          category: { select: { id: true, name: true, slug: true } },
          author: {
            select: { id: true, name: true, bio: true, avatarUrl: true },
          },
          tags: { select: { id: true, name: true, slug: true } },
        },
      },
    },
  });

  if (!author) {
    notFound();
  }

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: author.name,
          ...(author.role ? { jobTitle: author.role } : {}),
          ...(author.bio ? { description: author.bio } : {}),
          url: getCanonicalUrl(`/author/${slug}`),
        }}
      />
      <main className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6">
        <header className="space-y-2 border-b pb-6">
          <h1 className="text-3xl font-bold tracking-tight">{author.name}</h1>
          {author.role && (
            <p className="text-sm font-medium text-primary">{author.role}</p>
          )}
          {author.bio && (
            <p className="max-w-2xl text-muted-foreground">{author.bio}</p>
          )}
        </header>

        {author.posts.length === 0 ? (
          <p className="text-muted-foreground">No published articles yet.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {author.posts.map((post) => (
              <PostCard
                key={post.id}
                post={post as unknown as PublicPost}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
