import { getPublishedPosts } from "@/lib/posts";
import { getCanonicalUrl, siteConfig } from "@/lib/site";

export const revalidate = 3600;

export async function GET(): Promise<Response> {
  const { posts } = await getPublishedPosts(1, 15);

  const lines = [
    `# ${siteConfig.name}`,
    "",
    `> ${siteConfig.tagline} — ${siteConfig.description}`,
    "",
    "## Main Sections",
    `- Home: ${getCanonicalUrl("/")}`,
    `- All Guides: ${getCanonicalUrl("/blog")}`,
    `- Smart Home: ${getCanonicalUrl("/category/smart-home")}`,
    `- Charging & Accessories: ${getCanonicalUrl("/category/charging-accessories")}`,
    `- About & Editorial Policy: ${getCanonicalUrl("/about")}`,
    `- RSS Feed: ${getCanonicalUrl("/feed.xml")}`,
    "",
    "## Top Guides",
    ...posts.map(
      (post) =>
        `- [${post.title}](${getCanonicalUrl(`/blog/${post.slug}`)}): ${post.excerpt}`
    ),
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
    },
  });
}
