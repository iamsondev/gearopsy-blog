import type { MetadataRoute } from "next";
import { getAllSlugsForSitemap } from "@/lib/posts";
import { getCanonicalUrl } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { posts, categories, tags } = await getAllSlugsForSitemap();

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/blog",
    "/about",
    "/editorial-policy",
    "/contact",
    "/privacy",
    "/terms",
    "/affiliate-disclosure",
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

  return [...staticRoutes, ...postRoutes, ...categoryRoutes, ...tagRoutes];
}
