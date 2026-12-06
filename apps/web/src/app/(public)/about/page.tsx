import type { Metadata } from "next";
import Link from "next/link";
import { getCanonicalUrl, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `Learn about ${siteConfig.name}, our research-based editorial standards, and how we verify tech buying advice.`,
  alternates: { canonical: getCanonicalUrl("/about") },
};

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-10 px-4 py-12 sm:px-6">
      <header className="space-y-3 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          About {siteConfig.name}
        </h1>
        <p className="text-lg text-muted-foreground">
          {siteConfig.tagline} — Practical, research-backed advice to help you
          choose smarter tech.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Our Mission</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {siteConfig.name} helps US shoppers cut through marketing jargon when
          buying smart home gadgets, USB-C chargers, and everyday tech
          accessories. Every guide focuses on verifiable specifications,
          compatibility rules, and clear trade-offs.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Who Writes {siteConfig.name}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Articles are researched and written by the {siteConfig.name} Editorial
          team. We analyze manufacturer datasheets, standards documentation
          (such as USB-IF, CSA Matter, and WPC Qi2), and safety certifications
          (UL/ETL) to summarize what matters before you buy.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Editorial Standards</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
          <li>
            <strong>Research-based labeling:</strong> We do not conduct
            hands-on lab testing. Every analysis is clearly labeled{" "}
            <em>Research-based analysis</em> and never fabricates personal
            experience, ratings, or test scores.
          </li>
          <li>
            <strong>Fact verification:</strong> Key claims are cross-checked
            against primary manufacturer specs and official standards bodies,
            with sources listed at the end of each article.
          </li>
          <li>
            <strong>Corrections policy:</strong> If you spot an outdated spec or
            error, please reach out via our{" "}
            <Link href="/contact" className="text-blue-600 underline">
              Contact page
            </Link>
            . Confirmed corrections are updated promptly.
          </li>
          <li>
            <strong>Update policy:</strong> Every article displays both its
            original published date and its last updated date when material
            changes are made.
          </li>
        </ul>
      </section>
    </main>
  );
}
