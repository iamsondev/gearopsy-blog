// review before launch
import type { Metadata } from "next";
import { getCanonicalUrl, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Affiliate Disclosure",
  description: `Affiliate Disclosure for ${siteConfig.name}.`,
  alternates: { canonical: getCanonicalUrl("/affiliate-disclosure") },
};

export default function AffiliateDisclosurePage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">
        Affiliate Disclosure
      </h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {siteConfig.name} is currently non-commercial and does not use affiliate
        links or display advertisements. If affiliate links are enabled in the
        future, any qualifying links will be clearly disclosed on the page.
      </p>
    </main>
  );
}
