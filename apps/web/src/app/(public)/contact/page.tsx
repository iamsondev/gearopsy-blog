import type { Metadata } from "next";
import { ContactForm } from "@/components/public/contact-form";
import { getCanonicalUrl, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${siteConfig.name} for corrections, questions, or feedback.`,
  alternates: { canonical: getCanonicalUrl("/contact") },
};

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-2xl space-y-8 px-4 py-12 sm:px-6">
      <header className="space-y-2 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight">Contact</h1>
        <p className="text-muted-foreground">
          Have a question or spotted an outdated spec? Send us a message below.
        </p>
      </header>
      <ContactForm />
    </main>
  );
}
