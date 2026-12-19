# Gearopsy

> **Gear, decoded.** — Practical, research-backed advice to help you choose smarter tech (Smart Home gadgets & Charging/Tech Accessories).

## Stack

- **Monorepo**: Turborepo + pnpm workspaces
- **Frontend (`apps/web`)**: Next.js 15 (App Router, TypeScript, Tailwind CSS v4, shadcn/ui)
- **Database (`packages/db`)**: Prisma + PostgreSQL (Neon: `DATABASE_URL` pooled, `DIRECT_URL` direct)
- **Auth**: Auth.js v5 (Credentials, single admin, `bcryptjs`, JWT sessions)
- **Media**: Cloudinary (signed direct uploads via `/api/admin/upload-signature`)

## Local Setup

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` (root) and `packages/db/.env` (for Prisma CLI), then fill in:
   - `DATABASE_URL` (Neon pooled URL)
   - `DIRECT_URL` (Neon direct URL, without `-pooler`)
   - `AUTH_SECRET` (generate with `openssl rand -base64 32`)
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD` (**must be at least 12 characters**)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
   - `NEXT_PUBLIC_SITE_URL` (`http://localhost:3000` locally)
   - `NEXT_PUBLIC_SITE_NAME` (`Gearopsy`)
   - `NEXT_PUBLIC_SITE_TAGLINE` (`Gear, decoded.`)
   - `NEXT_PUBLIC_GA_ID` (optional; loads only after cookie consent)
   - `NEXT_PUBLIC_GSC_VERIFICATION` (optional)
   - `AFFILIATE_ENABLED` (`"false"` by default)

3. **Generate Prisma client, run migrations, and seed:**
   ```bash
   pnpm db:generate
   pnpm --filter @repo/db exec prisma migrate dev --name init
   pnpm db:seed
   ```

4. **Start the development server:**
   ```bash
   pnpm dev
   ```

## Routes Overview

- **Public**: `/`, `/blog`, `/blog/[slug]`, `/category/[slug]`, `/tag/[slug]`, `/type/[type]`, `/compare/[slug]`, `/author/[slug]`, `/search` (`noindex`), `/about`, `/editorial-policy`, `/privacy`, `/terms`, `/affiliate-disclosure`, `/contact`, `/unsubscribe` (`noindex`)
- **SEO / GEO**: `/sitemap.xml`, `/robots.txt`, `/feed.xml`, `/llms.txt`
- **Affiliate Redirect**: `/go/[id]` (active only when `AFFILIATE_ENABLED="true"`, disallowed in `robots.txt`)
- **Admin (`noindex`, protected)**: `/admin/login`, `/admin`, `/admin/posts`, `/admin/products`, `/admin/merchants`, `/admin/affiliate-links`, `/admin/categories`, `/admin/tags`, `/admin/media`, `/admin/messages`, `/admin/subscribers`

## Publishing a Post

1. Sign in at `/admin/login` using `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
2. Go to **Posts → New Post** (`/admin/posts/new`).
3. Fill in title, slug, excerpt, Quick Answer (`keyTakeaway`), Markdown content, category, tags, and cover image + descriptive alt text.
4. Set **Status** to `Published` (or set a future `Publish Date` to schedule) and click **Save Post**.
5. Use **Mark as reviewed** when updating an article's facts so `"Last updated"` (`lastReviewedAt`) stays accurate.

## Deploying to Vercel (Monorepo)

- **Root Directory**: `apps/web`
- **Install Command**: `pnpm install`
- **Build Command**: `pnpm --filter @repo/db db:generate && pnpm turbo run build --filter=web`
- **Production Migrations**: Run `pnpm --filter @repo/db exec prisma migrate deploy` against your production Neon database before or during release.
- Add all `.env` variables in **Vercel Project Settings → Environment Variables**.
- **Note**: Vercel Hobby is for non-commercial use. Keep `AFFILIATE_ENABLED="false"` and no ads until you upgrade to a commercial plan or move hosting.

## When I Buy a Domain

1. Update `NEXT_PUBLIC_SITE_URL` in Vercel Environment Variables to `https://yourdomain.com`.
2. Add the custom domain in **Vercel → Settings → Domains** and configure DNS.
3. Add a 301 redirect in `apps/web/next.config.ts` (`redirects()`) from your old `*.vercel.app` host to `https://yourdomain.com/:path*`.
4. Verify the new domain in **Google Search Console** (`NEXT_PUBLIC_GSC_VERIFICATION`) and submit `https://yourdomain.com/sitemap.xml`.
