import type { MetadataRoute } from "next";
import { EntityStatus, prisma } from "@repo/db";
import { getAllSlugsForSitemap } from "@/lib/posts";
import { getCanonicalUrl } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ posts, categories, tags }, comparisons] = await Promise.all([
    getAllSlugsForSitemap(),
    prisma.comparison.findMany({
      where: { status: EntityStatus.ACTIVE },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/blog",
    "/about",
    "/editorial-policy",
    "/contact",
    "/privacy",
    "/terms",
    "/affiliate-disclosure",
    "/type/buying-guide",
    "/type/comparison",
    "/type/analysis",
    "/type/explainer",
  ].map((path) => ({
    url: getCanonicalUrl(path || "/"),
    changeFrequency: "weekly",
    priority: path === "" ? 1.0 : 0.7,
  }));

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: getCanonicalUrl(`/blog/${post.slug}`),
    lastModified: post.updatedAt,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: getCanonicalUrl(`/category/${cat.slug}`),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const tagRoutes: MetadataRoute.Sitemap = tags.map((tag) => ({
    url: getCanonicalUrl(`/tag/${tag.slug}`),
    changeFrequency: "weekly",
    priority: 0.5,
  }));

  const comparisonRoutes: MetadataRoute.Sitemap = comparisons.map((comp) => ({
    url: getCanonicalUrl(`/compare/${comp.slug}`),
    lastModified: comp.updatedAt,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [
    ...staticRoutes,
    ...postRoutes,
    ...categoryRoutes,
    ...tagRoutes,
    ...comparisonRoutes,
  ];
}
