import { prisma, PostStatus, PostType, type Prisma } from "@repo/db";

const publicPostListSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  coverImageUrl: true,
  coverImageAlt: true,
  ogImageUrl: true,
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
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  author: {
    select: {
      id: true,
      name: true,
      bio: true,
      avatarUrl: true,
    },
  },
  tags: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
} satisfies Prisma.PostSelect;

const publicPostInclude = {
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  author: {
    select: {
      id: true,
      name: true,
      bio: true,
      avatarUrl: true,
    },
  },
  tags: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
} satisfies Prisma.PostInclude;

export type PublicPost = Prisma.PostGetPayload<{
  select: typeof publicPostListSelect;
}>;

export type PublicPostDetail = Prisma.PostGetPayload<{
  include: typeof publicPostInclude;
}>;

export interface PaginatedPostsResult {
  posts: PublicPost[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SitemapSlugsResult {
  posts: { slug: string; updatedAt: Date }[];
  categories: { slug: string }[];
  tags: { slug: string }[];
}

function publishedWhere(): Prisma.PostWhereInput {
  return {
    status: PostStatus.PUBLISHED,
    publishedAt: {
      lte: new Date(),
    },
  };
}

export async function getPublishedPosts(
  page = 1,
  limit = 12
): Promise<PaginatedPostsResult> {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const where = publishedWhere();

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      select: publicPostListSelect,
      orderBy: { publishedAt: "desc" },
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
    }),
    prisma.post.count({ where }),
  ]);

  return {
    posts,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function getPostBySlug(
  slug: string
): Promise<PublicPostDetail | null> {
  return prisma.post.findFirst({
    where: {
      ...publishedWhere(),
      slug,
    },
    include: publicPostInclude,
  });
}

export async function getPostsByCategory(
  categorySlug: string,
  page = 1,
  limit = 12
): Promise<PaginatedPostsResult> {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const where: Prisma.PostWhereInput = {
    ...publishedWhere(),
    category: {
      slug: categorySlug,
    },
  };

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      select: publicPostListSelect,
      orderBy: { publishedAt: "desc" },
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
    }),
    prisma.post.count({ where }),
  ]);

  return {
    posts,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function getPostsByTag(
  tagSlug: string,
  page = 1,
  limit = 12
): Promise<PaginatedPostsResult> {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const where: Prisma.PostWhereInput = {
    ...publishedWhere(),
    tags: {
      some: {
        slug: tagSlug,
      },
    },
  };

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      select: publicPostListSelect,
      orderBy: { publishedAt: "desc" },
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
    }),
    prisma.post.count({ where }),
  ]);

  return {
    posts,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function getPostsByType(
  type: PostType,
  page = 1,
  limit = 12
): Promise<PaginatedPostsResult> {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const where: Prisma.PostWhereInput = {
    ...publishedWhere(),
    type,
  };

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      select: publicPostListSelect,
      orderBy: { publishedAt: "desc" },
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
    }),
    prisma.post.count({ where }),
  ]);

  return {
    posts,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function getRelatedPosts(
  postId: string,
  categoryId: string,
  tagIds: string[],
  limit = 3
): Promise<PublicPost[]> {
  const safeLimit = Math.min(12, Math.max(1, limit));

  return prisma.post.findMany({
    where: {
      ...publishedWhere(),
      id: { not: postId },
      OR: [
        { categoryId },
        ...(tagIds.length > 0
          ? [
              {
                tags: {
                  some: {
                    id: { in: tagIds },
                  },
                },
              },
            ]
          : []),
      ],
    },
    select: publicPostListSelect,
    orderBy: { publishedAt: "desc" },
    take: safeLimit,
  });
}

export async function getAllSlugsForSitemap(): Promise<SitemapSlugsResult> {
  const [posts, categories, tags] = await Promise.all([
    prisma.post.findMany({
      where: publishedWhere(),
      select: {
        slug: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.category.findMany({
      select: { slug: true },
    }),
    prisma.tag.findMany({
      select: { slug: true },
    }),
  ]);

  return { posts, categories, tags };
}
