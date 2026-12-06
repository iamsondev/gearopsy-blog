# Gearopsy: Backend & Data Context (packages/db and server code)

Root `AGENTS.md` rules also apply, and they cover server code in `apps/web` too (server actions, route handlers, auth).

## Database
- Prisma + PostgreSQL on Neon. `DATABASE_URL` is the pooled connection, `DIRECT_URL` is direct (migrations). Schema datasource uses both.
- Package `@repo/db` exports a singleton PrismaClient (safe for Next.js hot reload) and re-exports Prisma types.
- Models: Post, Category, Tag (many-to-many with Post), Author, ContactMessage.
- Post fields support content quality and AEO/GEO: `keyTakeaway` (quick answer), `faq` (Json array of {question, answer}), `seoTitle`, `seoDescription`, `type` (BUYING_GUIDE, COMPARISON, ANALYSIS, EXPLAINER), `publishedAt`, `updatedAt`, `readingTime`, `coverImageAlt`.
- Indexes on Post.slug, status, publishedAt. Unique slugs on Post, Category, Tag.
- Migrations are created by me manually. Never edit applied migrations.

## Query rules
- Public query helpers (in `apps/web/src/lib/posts.ts`) return only `status = PUBLISHED` and `publishedAt <= now`.
- Use `select` / `include` deliberately to avoid N+1 queries and over-fetching. Paginate lists.
- Never return `passwordHash` to any client or API response.

## Validation and security
- Zod schemas for every server action and route handler input; infer TypeScript types from Zod.
- Every server action and `/api/admin/*` handler checks the Auth.js session server-side, even when middleware also protects the route.
- Passwords hashed with bcryptjs. Login rate limiting. Contact form: honeypot + rate limit.
- Cloudinary: signed uploads only, API secret never reaches the client. Validate file type and size (max 5MB).
- Markdown content is rendered without raw HTML (or sanitized) to prevent XSS.
- Secrets only from environment variables. Only `NEXT_PUBLIC_*` values may reach the client.

## Data for SEO / AEO / GEO
- Slug generation: lowercase, hyphenated, unique, editable.
- `readingTime` computed on save. `updatedAt` reflects real content changes so "Last updated" and JSON-LD `dateModified` are honest.
- Sitemap helper `getAllSlugsForSitemap` returns slug and updatedAt for PUBLISHED posts, categories, tags.
- Related-posts helper uses same category and shared tags.
- Seed data: sample posts are labeled "research-based analysis", never hands-on reviews.

## Do not
- Do not run prisma commands. List them under "Commands to run manually" (`prisma generate`, `prisma migrate dev`, `prisma db seed`).
- Do not hardcode URLs, secrets or credentials.
