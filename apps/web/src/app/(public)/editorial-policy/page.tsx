// review before launch
import type { Metadata } from "next";
import { getCanonicalUrl, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Editorial Policy",
  description: `Editorial standards, fact-checking, and update policy for ${siteConfig.name}.`,
  alternates: { canonical: getCanonicalUrl("/editorial-policy") },
};

export default function EditorialPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Editorial Policy</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {siteConfig.name} publishes research-based buying guides, comparisons,
        and explainers on smart home devices and charging accessories.
      </p>
      <h2 className="text-xl font-semibold">How We Research</h2>
      <p className="text-sm leading-relaxed text-muted-foreground">
        We rely on primary manufacturer datasheets, official standards
        documentation, and safety certifications. We do not publish fabricated
        hands-on reviews or invented test scores.
      </p>
      <h2 className="text-xl font-semibold">Updates &amp; Corrections</h2>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Articles are updated when product specifications or standards change.
        The &ldquo;Last updated&rdquo; date reflects substantive content
        revisions.
      </p>
    </main>
  );
}
