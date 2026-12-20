import type { Metadata } from "next";
import Link from "next/link";
import { PostStatus, PostType, prisma } from "@repo/db";
import { ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { NewsletterForm } from "@/components/public/newsletter-form";
import { PostCard } from "@/components/public/post-card";
import { SectionHeader } from "@/components/public/section-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getPublishedPosts, type PublicPost } from "@/lib/posts";
import { getCanonicalUrl, siteConfig } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: {
    absolute: `${siteConfig.name} — ${siteConfig.tagline}`,
  },
  description: siteConfig.description,
  alternates: {
    canonical: getCanonicalUrl("/"),
  },
};

export default async function HomePage() {
  const now = new Date();
  const [{ posts: allRecent }, categories] = await Promise.all([
    getPublishedPosts(1, 24),
    prisma.category.findMany({
      where: {
        posts: {
          some: {
            status: PostStatus.PUBLISHED,
            publishedAt: { lte: now },
          },
        },
      },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        _count: {
          select: {
            posts: {
              where: {
                status: PostStatus.PUBLISHED,
                publishedAt: { lte: now },
              },
            },
          },
        },
      },
    }),
  ]);

  const seenIds = new Set<string>();
  const takeUnique = (list: PublicPost[], limit: number): PublicPost[] => {
    const picked: PublicPost[] = [];
    for (const post of list) {
      if (seenIds.has(post.id)) continue;
      seenIds.add(post.id);
      picked.push(post);
      if (picked.length >= limit) break;
    }
    return picked;
  };

  const featuredPost = allRecent.find((p) => p.featured);
  const leadStory = featuredPost
    ? (seenIds.add(featuredPost.id), featuredPost)
    : takeUnique(allRecent, 1)[0];
  const latestArticles = takeUnique(allRecent, 3);
  const buyingGuides = takeUnique(
    allRecent.filter((p) => p.type === PostType.BUYING_GUIDE),
    3
  );
  const comparisons = takeUnique(
    allRecent.filter((p) => p.type === PostType.COMPARISON),
    3
  );

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              name: siteConfig.name,
              url: siteConfig.url,
              logo: getCanonicalUrl("/logo.svg"),
              description: siteConfig.description,
            },
            {
              "@type": "WebSite",
              name: siteConfig.name,
              url: siteConfig.url,
              potentialAction: {
                "@type": "SearchAction",
                target: `${siteConfig.url}/search?q={search_term_string}`,
                "query-input": "required name=search_term_string",
              },
            },
          ],
        }}
      />
      <main className="mx-auto max-w-6xl space-y-14 px-4 py-10 sm:px-6 sm:py-12">
        {/* Hero */}
        <section className="space-y-4 border-b pb-10">
          <Badge variant="outline" className="text-primary">
            {siteConfig.name}
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            {siteConfig.tagline}
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            Practical, research-backed advice to help you choose smarter tech.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild>
              <Link href="/blog">
                Browse All Guides
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/about">How We Research</Link>
            </Button>
          </div>
        </section>

        {/* Lead Story */}
        {leadStory && (
          <section aria-labelledby="lead-story-heading" className="space-y-5">
            <SectionHeader
              headingId="lead-story-heading"
              title="Lead Story"
              href="/blog"
              linkLabel="All articles"
            />
            <PostCard post={leadStory} />
          </section>
        )}

        {/* Category Entry Points */}
        {categories.length > 0 && (
          <section aria-labelledby="categories-heading" className="space-y-5">
            <SectionHeader
              headingId="categories-heading"
              title="Explore by Category"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="rounded-lg border p-5 transition-colors hover:border-primary/50 hover:bg-muted/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold">{cat.name}</h3>
                    <Badge variant="secondary">
                      {cat._count.posts}{" "}
                      {cat._count.posts === 1 ? "guide" : "guides"}
                    </Badge>
                  </div>
                  {cat.description && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      {cat.description}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Latest Articles */}
        {latestArticles.length > 0 && (
          <section aria-labelledby="latest-heading" className="space-y-5">
            <SectionHeader
              headingId="latest-heading"
              title="Latest Articles"
              href="/blog"
            />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestArticles.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </section>
        )}

        {/* Buying Guides */}
        {buyingGuides.length > 0 && (
          <section aria-labelledby="guides-heading" className="space-y-5">
            <SectionHeader
              headingId="guides-heading"
              title="Buying Guides"
              href="/type/buying-guide"
            />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {buyingGuides.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </section>
        )}

        {/* Comparisons */}
        {comparisons.length > 0 && (
          <section aria-labelledby="comparisons-heading" className="space-y-5">
            <SectionHeader
              headingId="comparisons-heading"
              title="Comparisons"
              href="/type/comparison"
            />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {comparisons.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </section>
        )}

        {/* Newsletter */}
        <section
          aria-labelledby="newsletter-heading"
          className="rounded-lg border bg-muted/30 p-6 sm:p-8"
        >
          <div className="mx-auto max-w-xl space-y-3">
            <h2 id="newsletter-heading" className="text-xl font-bold">
              Get new buying guides in your inbox
            </h2>
            <NewsletterForm />
          </div>
        </section>
      </main>
    </>
  );
}
