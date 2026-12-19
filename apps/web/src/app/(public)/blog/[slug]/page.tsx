import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostStatus, prisma, type FaqItem } from "@repo/db";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { AffiliateDisclosure } from "@/components/public/affiliate-disclosure";
import { PostCard } from "@/components/public/post-card";
import {
  ProductCard,
  type PublicProductData,
} from "@/components/public/product-card";
import { ReadingProgress } from "@/components/public/reading-progress";
import { ShareButtons } from "@/components/public/share-buttons";
import { TableOfContents } from "@/components/public/table-of-contents";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { getPostBySlug, getRelatedPosts } from "@/lib/posts";
import { getCanonicalUrl, siteConfig } from "@/lib/site";

export const revalidate = 3600;

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return prisma.post.findMany({
    where: {
      status: PostStatus.PUBLISHED,
      publishedAt: { lte: new Date() },
    },
    select: { slug: true },
  });
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return { title: "Article Not Found" };
  }

  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  const url = getCanonicalUrl(`/blog/${post.slug}`);
  const ogImage =
    post.ogImageUrl ||
    post.coverImageUrl ||
    getCanonicalUrl(`/blog/${post.slug}/opengraph-image`);
  const modifiedDate = post.lastReviewedAt ?? post.publishedAt ?? post.updatedAt;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title,
      description,
      siteName: siteConfig.name,
      publishedTime: post.publishedAt?.toISOString(),
      modifiedTime: modifiedDate.toISOString(),
      images: [
        {
          url: ogImage,
          alt: post.coverImageAlt || post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const canonicalUrl = getCanonicalUrl(`/blog/${post.slug}`);
  const faqList = Array.isArray(post.faq)
    ? (post.faq as unknown as FaqItem[])
    : [];

  const [relatedPosts, prevPost, nextPost, postProducts] = await Promise.all([
    getRelatedPosts(
      post.id,
      post.categoryId,
      post.tags.map((t) => t.id),
      3
    ),
    post.publishedAt
      ? prisma.post.findFirst({
          where: {
            status: PostStatus.PUBLISHED,
            publishedAt: { lt: post.publishedAt },
          },
          orderBy: { publishedAt: "desc" },
          select: { title: true, slug: true },
        })
      : null,
    post.publishedAt
      ? prisma.post.findFirst({
          where: {
            status: PostStatus.PUBLISHED,
            publishedAt: { gt: post.publishedAt, lte: new Date() },
          },
          orderBy: { publishedAt: "asc" },
          select: { title: true, slug: true },
        })
      : null,
    prisma.postProduct.findMany({
      where: { postId: post.id },
      orderBy: { position: "asc" },
      include: {
        product: {
          include: {
            affiliateLinks: {
              include: {
                merchant: { select: { name: true } },
              },
            },
          },
        },
      },
    }),
  ]);

  const publishedDate = post.publishedAt
    ? post.publishedAt.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const modifiedDate = post.lastReviewedAt ?? post.publishedAt ?? post.updatedAt;
  const updatedDate = modifiedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BlogPosting",
              headline: post.seoTitle || post.title,
              description: post.seoDescription || post.excerpt,
              url: canonicalUrl,
              datePublished: post.publishedAt?.toISOString(),
              dateModified: modifiedDate.toISOString(),
              image: [
                post.ogImageUrl ||
                  post.coverImageUrl ||
                  getCanonicalUrl(`/blog/${post.slug}/opengraph-image`),
              ],
              author: {
                "@type": "Person",
                name: post.author.name,
              },
              publisher: {
                "@type": "Organization",
                name: siteConfig.name,
                url: siteConfig.url,
              },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: getCanonicalUrl("/"),
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: post.category.name,
                  item: getCanonicalUrl(`/category/${post.category.slug}`),
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: post.title,
                  item: canonicalUrl,
                },
              ],
            },
            ...(faqList.length > 0
              ? [
                  {
                    "@type": "FAQPage",
                    mainEntity: faqList.map((item) => ({
                      "@type": "Question",
                      name: item.question,
                      acceptedAnswer: {
                        "@type": "Answer",
                        text: item.answer,
                      },
                    })),
                  },
                ]
              : []),
          ],
        }}
      />
      <ReadingProgress />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
        >
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link
            href={`/category/${post.category.slug}`}
            className="hover:text-foreground"
          >
            {post.category.name}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="truncate text-foreground">{post.title}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[1fr_260px]">
          <article className="min-w-0 space-y-8">
            <header className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/category/${post.category.slug}`}>
                  <Badge variant="secondary">{post.category.name}</Badge>
                </Link>
                <Badge variant="outline">
                  {post.type.replace("_", " ")}
                </Badge>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl">
                {post.title}
              </h1>

              <p className="text-lg text-muted-foreground">{post.excerpt}</p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-y py-3 text-xs text-muted-foreground">
                <span>
                  By <strong className="text-foreground">{post.author.name}</strong>
                </span>
                {publishedDate && <span>Published {publishedDate}</span>}
                <span>Last updated {updatedDate}</span>
                <span>{post.readingTime} min read</span>
              </div>
            </header>

            {post.coverImageUrl && (
              <figure className="overflow-hidden rounded-lg border bg-muted">
                <div className="relative aspect-[16/9] w-full">
                  <Image
                    src={post.coverImageUrl}
                    alt={post.coverImageAlt || post.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 800px"
                    className="object-cover"
                  />
                </div>
                {post.coverImageAlt && (
                  <figcaption className="border-t bg-background px-4 py-2 text-xs text-muted-foreground">
                    {post.coverImageAlt}
                  </figcaption>
                )}
              </figure>
            )}

            {/* Quick Answer Box */}
            <section
              aria-labelledby="quick-answer-heading"
              className="rounded-lg border border-blue-600/30 bg-blue-50/60 p-5 dark:bg-blue-950/20"
            >
              <h2
                id="quick-answer-heading"
                className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400"
              >
                Quick Answer
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-900 dark:text-slate-100">
                {post.keyTakeaway}
              </p>
            </section>

            {/* Research-based analysis note */}
            <aside className="rounded-md border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
              <strong>Research-based analysis:</strong> This guide is based on
              manufacturer specifications, standards documentation, and verified
              product data rather than hands-on lab testing.
            </aside>

            <AffiliateDisclosure />

            {/* Mobile TOC */}
            <div className="lg:hidden">
              <TableOfContents />
            </div>

            {/* Article Body */}
            <div data-article-body>
              <MarkdownRenderer content={post.content} />
            </div>

            {/* Products in this article */}
            {postProducts.length > 0 && (
              <section
                aria-labelledby="products-in-article-heading"
                className="space-y-6 border-t pt-8"
              >
                <h2
                  id="products-in-article-heading"
                  className="text-2xl font-bold tracking-tight"
                >
                  Products in this article
                </h2>
                <div className="space-y-6">
                  {postProducts.map((pp) => (
                    <ProductCard
                      key={pp.id}
                      product={pp.product as unknown as PublicProductData}
                      postId={post.id}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Tags */}
            {post.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t pt-6">
                <span className="text-xs font-medium text-muted-foreground">
                  Tags:
                </span>
                {post.tags.map((tag) => (
                  <Link key={tag.id} href={`/tag/${tag.slug}`}>
                    <Badge variant="outline">#{tag.name}</Badge>
                  </Link>
                ))}
              </div>
            )}

            {/* FAQ Accordion */}
            {faqList.length > 0 && (
              <section aria-labelledby="faq-heading" className="space-y-4 border-t pt-8">
                <h2
                  id="faq-heading"
                  className="text-2xl font-bold tracking-tight"
                >
                  Frequently Asked Questions
                </h2>
                <Accordion type="multiple" className="w-full">
                  {faqList.map((item, index) => (
                    <AccordionItem key={index} value={`faq-${index}`}>
                      <AccordionTrigger className="text-left font-medium">
                        {item.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </section>
            )}

            <ShareButtons url={canonicalUrl} title={post.title} />

            {/* Author Box */}
            <section
              aria-label="About the author"
              className="rounded-lg border bg-muted/30 p-5"
            >
              <p className="text-sm font-semibold">{post.author.name}</p>
              {post.author.bio && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {post.author.bio}
                </p>
              )}
            </section>

            {/* Previous / Next */}
            {(prevPost || nextPost) && (
              <nav
                aria-label="Adjacent articles"
                className="grid gap-4 border-t pt-6 sm:grid-cols-2"
              >
                <div>
                  {prevPost && (
                    <Link
                      href={`/blog/${prevPost.slug}`}
                      className="block rounded-md border p-3 hover:bg-muted/40"
                    >
                      <span className="text-xs text-muted-foreground">
                        Previous
                      </span>
                      <p className="mt-1 text-sm font-medium">
                        {prevPost.title}
                      </p>
                    </Link>
                  )}
                </div>
                <div>
                  {nextPost && (
                    <Link
                      href={`/blog/${nextPost.slug}`}
                      className="block rounded-md border p-3 text-right hover:bg-muted/40"
                    >
                      <span className="text-xs text-muted-foreground">
                        Next
                      </span>
                      <p className="mt-1 text-sm font-medium">
                        {nextPost.title}
                      </p>
                    </Link>
                  )}
                </div>
              </nav>
            )}
          </article>

          {/* Desktop Sticky TOC */}
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <TableOfContents />
            </div>
          </aside>
        </div>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <section
            aria-labelledby="related-heading"
            className="mt-16 space-y-6 border-t pt-10"
          >
            <h2
              id="related-heading"
              className="text-2xl font-bold tracking-tight"
            >
              Related Guides
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((related) => (
                <PostCard key={related.id} post={related} />
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
