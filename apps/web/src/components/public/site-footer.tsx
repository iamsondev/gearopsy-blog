import Link from "next/link";
import { NewsletterForm } from "@/components/public/newsletter-form";
import type { NavCategory } from "@/components/public/site-header";
import { siteConfig } from "@/lib/site";

interface SiteFooterProps {
  categories: NavCategory[];
}

export function SiteFooter({ categories }: SiteFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-3">
            <Link href="/" className="font-serif text-lg font-bold tracking-tight">
              {siteConfig.name}
            </Link>
            <p className="max-w-xs text-sm text-muted-foreground">
              {siteConfig.description}
            </p>
            <div className="pt-2">
              <NewsletterForm compact />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Categories
            </h2>
            <ul className="space-y-2 text-sm">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/blog"
                  className="text-muted-foreground hover:text-foreground"
                >
                  All Articles
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Trust &amp; Legal
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/editorial-policy"
                  className="text-muted-foreground hover:text-foreground"
                >
                  Editorial Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/affiliate-disclosure"
                  className="text-muted-foreground hover:text-foreground"
                >
                  Affiliate Disclosure
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-muted-foreground hover:text-foreground"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-muted-foreground hover:text-foreground"
                >
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-muted-foreground hover:text-foreground"
                >
                  Contact
                </Link>
              </li>
              <li>
                <a
                  href="/feed.xml"
                  className="text-muted-foreground hover:text-foreground"
                >
                  RSS Feed
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t pt-6 text-center text-xs text-muted-foreground">
          &copy; {year} {siteConfig.name}. All rights reserved.
        </div>
      </div>

      <div
        aria-hidden="true"
        className="mx-auto max-w-6xl overflow-hidden px-4 pb-4 sm:px-6"
      >
        <p className="select-none text-center font-serif text-[clamp(3.5rem,17vw,13rem)] font-black leading-none tracking-tighter text-slate-900/10 dark:text-slate-50/10">
          {siteConfig.name}
        </p>
      </div>
    </footer>
  );
}
