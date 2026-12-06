# Gearopsy: Frontend Context (apps/web)

Root `AGENTS.md` rules also apply.

## Design
- Clean, modern "digital magazine": light background, dark navy text, restrained blue accent, generous whitespace, mobile-first. Dark mode via next-themes.
- Fonts via next/font (Inter). shadcn/ui components, default theme tokens.
- Accessibility: semantic HTML, visible focus states, contrast, aria labels, keyboard navigation.

## Next.js conventions
- App Router, route groups `(public)` and `(admin)`.
- Public pages: static generation or ISR (`revalidate`), `generateStaticParams`. After admin changes call `revalidatePath` / `revalidateTag`.
- Server components by default. Add `"use client"` only when needed (interactivity, hooks).
- Images: `next/image` with explicit width/height (or fill + aspect ratio), no layout shift. Cloudinary URLs use f_auto,q_auto.
- Forms: react-hook-form + Zod. Errors inline, feedback via sonner.
- One shared Markdown renderer component used by the public article page and the admin preview.

## SEO (classic search)
- `generateMetadata` on every page. Title template `%s | Gearopsy`. Unique title (about 60 chars) and meta description (about 160 chars) per page. Use seoTitle / seoDescription with fallbacks.
- Canonical URL on every page from `lib/site.ts`.
- Open Graph and Twitter cards; dynamic OG image via next/og for posts.
- `app/sitemap.ts` (posts, categories, tags, static pages, lastModified from updatedAt) and `app/robots.ts` (disallow /admin, /api and /search; link sitemap).
- Clean readable URLs: `/blog/[slug]`, `/category/[slug]`, `/tag/[slug]`.
- One H1 per page, logical H2/H3 hierarchy. Breadcrumbs with BreadcrumbList schema.
- Internal linking: related posts, category and tag links, "Start here" guides.
- Performance: fast LCP, small JS, preconnect to res.cloudinary.com, lazy-load below-the-fold images.
- Search Console verification via NEXT_PUBLIC_GSC_VERIFICATION. GA4 via next/script only when NEXT_PUBLIC_GA_ID is set.
- 301 redirect mechanism: empty `redirects` array in next.config with a comment on redirecting the old vercel.app domain after a custom domain is bought.

## AEO (answer engine optimization: featured snippets, "People also ask", voice)
- Every article starts with a **Quick answer** box (2-3 sentences, direct answer) from the `keyTakeaway` field, before any intro fluff.
- Question-style H2/H3 headings that match real queries ("Which smart plug works with HomeKit?"), each followed by a concise answer paragraph (40-60 words) and then detail.
- Comparison tables, pros/cons lists, numbered steps and definition-style sentences where they genuinely help. Real HTML tables and lists, not images.
- FAQ section on articles from the `faq` JSON, rendered as an accordion that stays in the HTML (no content hidden from crawlers), plus FAQPage JSON-LD.
- Keep paragraphs short and self-contained so a passage can be quoted on its own.

## GEO (generative engine optimization: being cited by AI answers)
- Be a citable source: state facts plainly, name the source for each key claim, link to primary sources (manufacturer specs, standards bodies) at the end of the article ("Sources" section).
- Show **author, published date and "Last updated" date** on every article. Author box with a short bio. About, Editorial Policy and Contact pages must exist and be linked from the footer (E-E-A-T and trust signals).
- Label content type honestly ("Research-based analysis"). Never fabricate testing or experience.
- Include original value: comparison tables, checklists, decision rules ("Pick X if..., pick Y if..."), clearly stated assumptions and prices with date.
- Consistent entity naming: always "Gearopsy", same logo/description/Organization schema everywhere.
- JSON-LD: Organization + WebSite (SearchAction) on home, BlogPosting (headline, image, datePublished, dateModified, author, publisher) on articles, FAQPage, BreadcrumbList. Escape JSON safely.
- `/llms.txt` route: site description, main sections and top guides in plain text. `/feed.xml` RSS.
- Do not block legitimate crawlers in robots.txt beyond /admin, /api and /search.
- No guarantee of AI citation; the goal is clear, accurate, verifiable, well-structured content.

## Do not
- Do not add fake reviews, ratings, "I tested" claims or invented statistics.
- Do not add affiliate links or ads (AFFILIATE_ENABLED is false for now).
- Do not stuff keywords or generate thin, repetitive pages.
