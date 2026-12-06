// review before launch
import type { Metadata } from "next";
import { getCanonicalUrl, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `Terms of Use for ${siteConfig.name}.`,
  alternates: { canonical: getCanonicalUrl("/terms") },
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Terms of Use</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        All content on {siteConfig.name} is provided for informational purposes
        only. Product specifications and prices can change without notice;
        always verify details with the manufacturer before purchasing.
      </p>
    </main>
  );
}
