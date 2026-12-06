# Gearopsy: Project Context (root)

This file lives in the monorepo root. Also read `apps/web/AGENTS.md` (frontend, SEO, AEO, GEO) and `packages/db/AGENTS.md` (backend, data, security) before working in those folders.

## Project
- Name: **Gearopsy**. Tagline: **Gear, decoded.**
- US-focused, American-English tech buying-advice blog.
- Niche: Smart Home gadgets + Charging & Tech Accessories.
- Content types: Buying Guides, Comparisons, Research-based Analysis, Explainers. No news section at launch.
- Goal now: earn search, AI-answer and social traffic. No monetization yet (no ads, no affiliate links). Hosted on Vercel Hobby, so keep it non-commercial for now.
- The author cannot hands-on test products. Never label content "hands-on review". Use "Research-based analysis". Never invent ratings, test results, quotes or personal experience.

## Stack
- Monorepo: Turborepo + pnpm workspaces
- apps/web: Next.js (App Router, TypeScript, src dir), Tailwind CSS, shadcn/ui
- packages/db: Prisma + PostgreSQL (Neon; DATABASE_URL pooled, DIRECT_URL direct), exported as `@repo/db`
- Images: Cloudinary (signed direct uploads)
- Auth: Auth.js v5, Credentials, single admin
- Deploy: Vercel (Root Directory = apps/web)

## Structure
```
gearopsy/
  AGENTS.md
  apps/web/AGENTS.md        frontend + SEO/AEO/GEO rules
  packages/db/AGENTS.md     backend/data rules
  apps/web/                 route groups (public) and (admin)
  packages/db/              Prisma schema, client, seed
```

## Global rules
1. **Never hardcode the vercel.app URL.** Canonical, sitemap, OG, feed and JSON-LD URLs all come from `apps/web/src/lib/site.ts` (env NEXT_PUBLIC_SITE_URL). A domain change must be a one-line env change.
2. Site name and tagline come from `site.ts` (defaults "Gearopsy", "Gear, decoded.").
3. **TypeScript strict mode.** No `any`, no `@ts-ignore`. Use Zod for runtime validation and infer types from Zod and Prisma. Explicit return types on exported functions.
4. Public queries return only PUBLISHED posts.
5. Every /admin route, server action and /api/admin route checks the session server-side. Admin pages are noindex.
6. Markdown is rendered without raw HTML (or sanitized).
7. Every image has descriptive alt text.
8. Content honesty: facts must be verifiable, show published and updated dates, label non-hands-on content clearly.

## Working rules for the AI agent (IMPORTANT)
- **Do NOT run any command.** No terminal, installs, dev server, builds, migrations, prisma generate, git. Not in the background, not in the foreground.
- Only create and edit files. Write dependencies into package.json by hand.
- At the end of every task print a section **"Commands to run manually"** with exact bash commands in order, plus the .env values I must fill.
- If something needs a CLI (for example shadcn add), list the command there instead of running it.
- Do not guess secrets. Use `.env.example` placeholders.
- If a task is too large, finish what you can, say exactly what is left, and stop.
