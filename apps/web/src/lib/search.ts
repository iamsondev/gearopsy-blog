import { PostStatus, prisma } from "@repo/db";

export interface SearchPostResult {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  readingTime: number;
  category: {
    name: string;
    slug: string;
  };
}

export async function searchPublishedPosts(
  rawQuery: string,
  limit = 20
): Promise<SearchPostResult[]> {
  const query = rawQuery.trim();
  if (query.length < 2) {
    return [];
  }

  const safeLimit = Math.min(50, Math.max(1, limit));

  return prisma.post.findMany({
    where: {
      status: PostStatus.PUBLISHED,
      publishedAt: { lte: new Date() },
      OR: [
        { title: { contains: query, mode: "insensitive" } },
        { excerpt: { contains: query, mode: "insensitive" } },
        { category: { name: { contains: query, mode: "insensitive" } } },
        { tags: { some: { name: { contains: query, mode: "insensitive" } } } },
      ],
    },
    orderBy: { publishedAt: "desc" },
    take: safeLimit,
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      readingTime: true,
      category: {
        select: {
          name: true,
          slug: true,
        },
      },
    },
  });
}
