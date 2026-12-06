import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { FadeIn } from "@/components/motion";
import { PostCard } from "@/components/public/post-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getPostsByCategory, getPublishedPosts } from "@/lib/posts";
import { getCanonicalUrl, siteConfig } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: `${siteConfig.name} — ${siteConfig.tagline}`,
  description: siteConfig.description,
  alternates: {
    canonical: getCanonicalUrl("/"),
  },
};

export default async function HomePage() {
  const [{ posts }, smartHome, charging] = await Promise.all([
    getPublishedPosts(1, 7),
    getPostsByCategory("smart-home", 1, 3),
    getPostsByCategory("charging-accessories", 1, 3),
  ]);

  const [featuredPost, ...latestPosts] = posts;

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
      <main className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6">
      {/* Hero */}
      <FadeIn>
        <section className="space-y-4 border-b pb-12">
        <Badge variant="outline" className="text-blue-600 dark:text-blue-400">
          {siteConfig.name}
        </Badge>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-5xl">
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
      </FadeIn>

      {/* Start Here */}
      <section aria-labelledby="start-here-heading" className="space-y-4">
        <h2
          id="start-here-heading"
          className="text-xl font-semibold tracking-tight"
        >
          Start Here
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Link
            href="/category/smart-home"
            className="rounded-lg border p-4 transition-colors hover:border-blue-600/50 hover:bg-muted/40"
          >
            <h3 className="font-semibold">Smart Home</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Matter, Thread, smart plugs, and home automation basics.
            </p>
          </Link>
          <Link
            href="/category/charging-accessories"
            className="rounded-lg border p-4 transition-colors hover:border-blue-600/50 hover:bg-muted/40"
          >
            <h3 className="font-semibold">Charging &amp; Accessories</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              GaN chargers, USB-C PD wattage, Qi2, and MagSafe specs.
            </p>
          </Link>
          <Link
            href="/type/comparison"
            className="rounded-lg border p-4 transition-colors hover:border-blue-600/50 hover:bg-muted/40"
          >
            <h3 className="font-semibold">Side-by-Side Comparisons</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Clear spec tables and decision rules to pick the right gear.
            </p>
          </Link>
        </div>
      </section>

      {/* Featured Post */}
      {featuredPost && (
        <section aria-labelledby="featured-heading" className="space-y-4">
          <h2
            id="featured-heading"
            className="text-2xl font-bold tracking-tight"
          >
            Featured Guide
          </h2>
          <PostCard post={featuredPost} />
        </section>
      )}

      {/* Latest Posts */}
      {latestPosts.length > 0 && (
        <section aria-labelledby="latest-heading" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2
              id="latest-heading"
              className="text-2xl font-bold tracking-tight"
            >
              Latest Articles
            </h2>
            <Link
              href="/blog"
              className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              View all
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latestPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* Category Sections */}
      {smartHome.posts.length > 0 && (
        <section aria-labelledby="smarthome-heading" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2
              id="smarthome-heading"
              className="text-2xl font-bold tracking-tight"
            >
              Smart Home
            </h2>
            <Link
              href="/category/smart-home"
              className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              More Smart Home
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {smartHome.posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}

      {charging.posts.length > 0 && (
        <section aria-labelledby="charging-heading" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2
              id="charging-heading"
              className="text-2xl font-bold tracking-tight"
            >
              Charging &amp; Accessories
            </h2>
            <Link
              href="/category/charging-accessories"
              className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              More Charging
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {charging.posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}
    </main>
    </>
  );
}
