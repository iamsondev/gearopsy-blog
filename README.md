# Gearopsy

> **Gear, decoded.** — Practical, research-backed advice to help you choose smarter tech.

## Stack

- **Monorepo**: Turborepo + pnpm workspaces
- **Frontend (`apps/web`)**: Next.js (App Router, TypeScript, Tailwind CSS, shadcn/ui)
- **Database (`packages/db`)**: Prisma + PostgreSQL (Neon: `DATABASE_URL` pooled, `DIRECT_URL` direct)
- **Auth**: Auth.js v5 (Credentials, single admin, `bcryptjs`)
- **Media**: Cloudinary (signed direct uploads)

## Local Setup

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` (at root) and `packages/db/.env` (for Prisma CLI), then fill in:
   - `DATABASE_URL` (Neon pooled URL)
   - `DIRECT_URL` (Neon direct URL)
   - `AUTH_SECRET` (`openssl rand -base64 32`)
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD`
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
   - `NEXT_PUBLIC_SITE_URL` (`http://localhost:3000` locally)
   - `NEXT_PUBLIC_SITE_NAME` (`Gearopsy`)
   - `NEXT_PUBLIC_SITE_TAGLINE` (`Gear, decoded.`)
   - `NEXT_PUBLIC_GA_ID` (optional)
   - `NEXT_PUBLIC_GSC_VERIFICATION` (optional)
   - `AFFILIATE_ENABLED` (`"false"`)

3. **Generate Prisma client, run migrations, and seed admin + sample posts:**
   ```bash
   pnpm db:generate
   pnpm db:migrate
   pnpm db:seed
   ```

4. **Start the development server:**
   ```bash
   pnpm dev
   ```

## Publishing a Post

1. Sign in at `/admin/login` using `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
2. Go to **Posts → New Post** (`/admin/posts/new`).
3. Fill in title, slug, excerpt, Quick Answer (`keyTakeaway`), Markdown content, category, tags, and cover image + alt text.
4. Set **Status** to `Published` and click **Save Post**.

## Deploying to Vercel (Monorepo)

- **Root Directory**: `apps/web`
- **Install Command**: `pnpm install`
- **Build Command**: `pnpm --filter @repo/db db:generate && pnpm turbo run build --filter=web`
- **Production Migrations**: Run `pnpm --filter @repo/db exec prisma migrate deploy` against your production Neon database before or during release.
- Add all `.env` variables in **Vercel Project Settings → Environment Variables**.

## When I Buy a Domain

1. Update `NEXT_PUBLIC_SITE_URL` in Vercel Environment Variables to `https://yourdomain.com`.
2. Add the custom domain in **Vercel → Settings → Domains** and configure DNS.
3. Add a 301 redirect in `apps/web/next.config.ts` (`redirects()`) from your old `*.vercel.app` host to `https://yourdomain.com/:path*`.
4. Verify the new domain in **Google Search Console** (`NEXT_PUBLIC_GSC_VERIFICATION`) and submit `https://yourdomain.com/sitemap.xml`.
