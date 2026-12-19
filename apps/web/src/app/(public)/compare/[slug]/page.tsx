import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EntityStatus, prisma } from "@repo/db";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { ComparisonTable } from "@/components/public/comparison-table";
import { getCanonicalUrl } from "@/lib/site";

export const revalidate = 3600;

interface ComparePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return prisma.comparison.findMany({
    where: { status: EntityStatus.ACTIVE },
    select: { slug: true },
  });
}

export async function generateMetadata({
  params,
}: ComparePageProps): Promise<Metadata> {
  const { slug } = await params;
  const comparison = await prisma.comparison.findFirst({
    where: { slug, status: EntityStatus.ACTIVE },
    select: { title: true, description: true },
  });

  if (!comparison) {
    return { title: "Comparison Not Found" };
  }

  return {
    title: comparison.title,
    description:
      comparison.description ||
      `Side-by-side comparison: ${comparison.title} on Gearopsy.`,
    alternates: {
      canonical: getCanonicalUrl(`/compare/${slug}`),
    },
  };
}

export default async function ComparePage({ params }: ComparePageProps) {
  const { slug } = await params;
  const comparison = await prisma.comparison.findFirst({
    where: { slug, status: EntityStatus.ACTIVE },
    include: {
      items: {
        orderBy: { position: "asc" },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              brand: true,
              bestFor: true,
              methodology: true,
              verdict: true,
              pros: true,
              cons: true,
            },
          },
        },
      },
    },
  });

  if (!comparison) {
    notFound();
  }

  const canonicalUrl = getCanonicalUrl(`/compare/${comparison.slug}`);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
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
              name: comparison.title,
              item: canonicalUrl,
            },
          ],
        }}
      />
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
        >
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground">{comparison.title}</span>
        </nav>

        <header className="space-y-3 border-b pb-6">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {comparison.title}
          </h1>
          {comparison.description && (
            <p className="max-w-2xl text-muted-foreground">
              {comparison.description}
            </p>
          )}
        </header>

        <ComparisonTable items={comparison.items} />
      </main>
    </>
  );
}
