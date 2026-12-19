// review before launch
import type { Metadata } from "next";
import { getCanonicalUrl, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${siteConfig.name}.`,
  alternates: { canonical: getCanonicalUrl("/privacy") },
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {siteConfig.name} respects your privacy. We collect only the information
        you voluntarily submit through our contact form (name, email address,
        and message) or our newsletter signup (email address). You can
        unsubscribe from the newsletter at any time using the unsubscribe link.
      </p>
      <h2 className="text-xl font-semibold">Analytics &amp; Cookies</h2>
      <p className="text-sm leading-relaxed text-muted-foreground">
        If analytics are enabled, aggregated usage data may be collected to
        understand which guides are most helpful. We do not sell personal
        information.
      </p>
    </main>
  );
}
